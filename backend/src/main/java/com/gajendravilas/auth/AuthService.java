package com.gajendravilas.auth;

import com.gajendravilas.common.ApiException;
import com.gajendravilas.common.AuditService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final OtpVerificationRepository otpVerificationRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuditService auditService;
    private final SecureRandom otpRandom = new SecureRandom();

    @Value("${app.security.max-failed-login-attempts:5}")
    private int maxFailedAttempts;

    @Value("${app.security.lockout-minutes:15}")
    private int lockoutMinutes;

    @Value("${app.otp.expiry-minutes:5}")
    private int otpExpiryMinutes;

    @Value("${app.otp.expose-in-response:true}")
    private boolean exposeOtpInResponse;

    @Transactional
    public AuthDtos.AuthResponse register(AuthDtos.RegisterRequest req) {
        String email = req.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw ApiException.conflict("An account with this email already exists");
        }
        Role customerRole = roleRepository.findByName("CUSTOMER")
                .orElseThrow(() -> ApiException.badRequest("CUSTOMER role not initialized"));

        User user = User.builder()
                .email(email)
                .passwordHash(passwordEncoder.encode(req.getPassword()))
                .fullName(req.getFullName().trim())
                .phone(req.getPhone() != null ? req.getPhone().trim() : null)
                .roles(new HashSet<>(Set.of(customerRole)))
                .build();
        user = userRepository.save(user);
        auditService.record(user.getId(), user.getEmail(), "REGISTER", "USER", user.getId().toString(), "Customer registered");
        return issueTokens(user, UUID.randomUUID());
    }

    @Transactional
    public AuthDtos.AuthResponse login(AuthDtos.LoginRequest req) {
        String email = req.getEmail().trim().toLowerCase();
        User user = userRepository.findByEmailIgnoreCaseAndDeletedAtIsNull(email)
                .orElseThrow(() -> ApiException.unauthorized("Invalid email or password"));

        if (!user.isActive()) {
            throw ApiException.forbidden("Account is deactivated. Please contact support.");
        }
        if (user.isLocked()) {
            throw ApiException.forbidden("Account is temporarily locked due to multiple failed login attempts. Try again later.");
        }

        if (!passwordEncoder.matches(req.getPassword(), user.getPasswordHash())) {
            int attempts = user.getFailedLoginAttempts() + 1;
            user.setFailedLoginAttempts(attempts);
            if (attempts >= maxFailedAttempts) {
                user.setLockedUntil(Instant.now().plus(lockoutMinutes, ChronoUnit.MINUTES));
                auditService.record(user.getId(), user.getEmail(), "ACCOUNT_LOCKED", "USER", user.getId().toString(), "Locked after failed login attempts");
            }
            userRepository.save(user);
            throw ApiException.unauthorized("Invalid email or password");
        }

        user.setFailedLoginAttempts(0);
        user.setLockedUntil(null);
        user.setLastLoginAt(Instant.now());
        userRepository.save(user);
        auditService.record(user.getId(), user.getEmail(), "LOGIN", "USER", user.getId().toString(), "User logged in");
        return issueTokens(user, UUID.randomUUID());
    }

    @Transactional
    public AuthDtos.AuthResponse refresh(AuthDtos.RefreshRequest req) {
        String hash = jwtService.sha256Hex(req.getRefreshToken());
        RefreshToken existing = refreshTokenRepository.findByTokenHash(hash)
                .orElseThrow(() -> ApiException.unauthorized("Invalid refresh token"));

        if (existing.isRevoked()) {
            // Token reuse detected — revoke entire family
            refreshTokenRepository.revokeFamily(existing.getFamilyId(), Instant.now());
            throw ApiException.unauthorized("Refresh token was already used. Please sign in again.");
        }
        if (existing.getExpiresAt().isBefore(Instant.now())) {
            throw ApiException.unauthorized("Refresh token has expired");
        }

        existing.setRevoked(true);
        existing.setRevokedAt(Instant.now());
        refreshTokenRepository.save(existing);

        return issueTokens(existing.getUser(), existing.getFamilyId());
    }

    @Transactional
    public void logout(UUID userId, String rawRefreshToken) {
        if (rawRefreshToken != null && !rawRefreshToken.isBlank()) {
            refreshTokenRepository.findByTokenHash(jwtService.sha256Hex(rawRefreshToken))
                    .ifPresent(rt -> refreshTokenRepository.revokeFamily(rt.getFamilyId(), Instant.now()));
        } else if (userId != null) {
            refreshTokenRepository.revokeAllForUser(userId, Instant.now());
        }
    }

    @Transactional
    public String requestPasswordReset(String email) {
        return userRepository.findByEmailIgnoreCaseAndDeletedAtIsNull(email.trim().toLowerCase())
                .map(user -> {
                    String rawToken = jwtService.generateOpaqueToken();
                    PasswordResetToken prt = PasswordResetToken.builder()
                            .user(user)
                            .tokenHash(jwtService.sha256Hex(rawToken))
                            .expiresAt(Instant.now().plus(30, ChronoUnit.MINUTES))
                            .build();
                    passwordResetTokenRepository.save(prt);
                    auditService.record(user.getId(), user.getEmail(), "PASSWORD_RESET_REQUESTED", "USER", user.getId().toString(), "Password reset token issued");
                    log.info("Password reset token generated for {}", user.getEmail());
                    return rawToken;
                })
                .orElse(null);
    }

    @Transactional
    public void resetPassword(AuthDtos.ResetPasswordRequest req) {
        String hash = jwtService.sha256Hex(req.getToken());
        PasswordResetToken prt = passwordResetTokenRepository.findByTokenHash(hash)
                .orElseThrow(() -> ApiException.badRequest("Invalid or expired password reset token"));

        if (prt.isUsed() || prt.getExpiresAt().isBefore(Instant.now())) {
            throw ApiException.badRequest("Password reset token has expired or already been used");
        }

        User user = prt.getUser();
        user.setPasswordHash(passwordEncoder.encode(req.getNewPassword()));
        user.setFailedLoginAttempts(0);
        user.setLockedUntil(null);
        userRepository.save(user);

        prt.setUsed(true);
        passwordResetTokenRepository.save(prt);
        refreshTokenRepository.revokeAllForUser(user.getId(), Instant.now());
        auditService.record(user.getId(), user.getEmail(), "PASSWORD_RESET_COMPLETED", "USER", user.getId().toString(), "Password updated");
    }

    @Transactional
    public AuthDtos.OtpDispatchResponse requestMobileOtp(String rawPhone) {
        String phone = normalizeIndianPhone(rawPhone);
        String otp = String.format("%06d", otpRandom.nextInt(1_000_000));
        OtpVerification record = OtpVerification.builder()
                .phone(phone)
                .otpHash(jwtService.sha256Hex(phone + ":" + otp))
                .expiresAt(Instant.now().plus(otpExpiryMinutes, ChronoUnit.MINUTES))
                .build();
        otpVerificationRepository.save(record);

        boolean exists = userRepository.findFirstByPhoneAndDeletedAtIsNull(phone).isPresent();
        log.info("Mobile OTP generated for {} (expires in {}m)", phone, otpExpiryMinutes);
        auditService.record(null, phone, "OTP_REQUESTED", "USER", phone, "Mobile login OTP dispatched");

        return AuthDtos.OtpDispatchResponse.builder()
                .phone(phone)
                .expiresInSeconds(otpExpiryMinutes * 60)
                .existingCustomer(exists)
                .demoOtp(exposeOtpInResponse ? otp : null)
                .build();
    }

    @Transactional
    public AuthDtos.AuthResponse verifyMobileOtp(AuthDtos.OtpVerifyRequest req) {
        String phone = normalizeIndianPhone(req.getPhone());
        OtpVerification record = otpVerificationRepository.findTopByPhoneAndVerifiedFalseOrderByCreatedAtDesc(phone)
                .orElseThrow(() -> ApiException.unauthorized("No active OTP found. Please request a new OTP."));

        if (record.getExpiresAt().isBefore(Instant.now())) {
            throw ApiException.unauthorized("OTP has expired. Please request a new OTP.");
        }
        if (record.getAttempts() >= 5) {
            throw ApiException.forbidden("Too many invalid OTP attempts. Please request a new OTP.");
        }

        String candidateHash = jwtService.sha256Hex(phone + ":" + req.getOtp().trim());
        if (!candidateHash.equals(record.getOtpHash())) {
            record.setAttempts(record.getAttempts() + 1);
            otpVerificationRepository.save(record);
            throw ApiException.unauthorized("Invalid OTP. Please try again.");
        }

        record.setVerified(true);
        otpVerificationRepository.save(record);

        User user = userRepository.findFirstByPhoneAndDeletedAtIsNull(phone).orElseGet(() -> {
            Role customerRole = roleRepository.findByName("CUSTOMER")
                    .orElseThrow(() -> ApiException.badRequest("CUSTOMER role not initialized"));
            String digits = phone.replaceAll("[^0-9]", "");
            String name = (req.getFullName() != null && !req.getFullName().isBlank())
                    ? req.getFullName().trim()
                    : "Gajendra Vilas Customer";
            User created = User.builder()
                    .email(digits + "@mobile.gajendravilas.com")
                    .passwordHash(passwordEncoder.encode(UUID.randomUUID().toString()))
                    .fullName(name)
                    .phone(phone)
                    .emailVerified(true)
                    .roles(new HashSet<>(Set.of(customerRole)))
                    .build();
            return userRepository.save(created);
        });

        if (!user.isActive()) {
            throw ApiException.forbidden("Account is deactivated. Please contact support.");
        }
        if (req.getFullName() != null && !req.getFullName().isBlank() && "Gajendra Vilas Customer".equals(user.getFullName())) {
            user.setFullName(req.getFullName().trim());
        }
        user.setLastLoginAt(Instant.now());
        user = userRepository.save(user);

        auditService.record(user.getId(), user.getEmail(), "OTP_LOGIN", "USER", user.getId().toString(), "Signed in via mobile OTP: " + phone);
        return issueTokens(user, UUID.randomUUID());
    }

    public static String normalizeIndianPhone(String raw) {
        if (raw == null) throw ApiException.badRequest("Mobile number is required");
        String digits = raw.replaceAll("[^0-9]", "");
        if (digits.length() == 12 && digits.startsWith("91")) {
            digits = digits.substring(2);
        } else if (digits.length() == 11 && digits.startsWith("0")) {
            digits = digits.substring(1);
        }
        if (!digits.matches("^[6-9]\\d{9}$")) {
            throw ApiException.badRequest("Please enter a valid 10-digit Indian mobile number");
        }
        return "+91" + digits;
    }

    public AuthDtos.UserSummary toSummary(User user) {
        return AuthDtos.UserSummary.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .roles(user.getRoles().stream().map(Role::getName).sorted().toList())
                .build();
    }

    private AuthDtos.AuthResponse issueTokens(User user, UUID familyId) {
        String accessToken = jwtService.generateAccessToken(user);
        String rawRefresh = jwtService.generateOpaqueToken();
        RefreshToken rt = RefreshToken.builder()
                .user(user)
                .tokenHash(jwtService.sha256Hex(rawRefresh))
                .familyId(familyId)
                .expiresAt(jwtService.computeRefreshExpiry())
                .build();
        refreshTokenRepository.save(rt);

        return AuthDtos.AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(rawRefresh)
                .expiresInSeconds(jwtService.getAccessExpirationSeconds())
                .user(toSummary(user))
                .build();
    }
}
