package com.gajendravilas.auth;

import com.gajendravilas.common.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "Registration, JWT login, refresh token rotation, and password reset")
public class AuthController {
    private final AuthService authService;
    private final UserRepository userRepository;

    @PostMapping("/register")
    @Operation(summary = "Register a new customer account")
    public ResponseEntity<ApiResponse<AuthDtos.AuthResponse>> register(@Valid @RequestBody AuthDtos.RegisterRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Account created successfully", authService.register(req)));
    }

    @PostMapping("/login")
    @Operation(summary = "Authenticate with email and password")
    public ResponseEntity<ApiResponse<AuthDtos.AuthResponse>> login(@Valid @RequestBody AuthDtos.LoginRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Signed in successfully", authService.login(req)));
    }

    @PostMapping("/otp/request")
    @Operation(summary = "Request a 6-digit login OTP for an Indian mobile number")
    public ResponseEntity<ApiResponse<AuthDtos.OtpDispatchResponse>> requestOtp(@Valid @RequestBody AuthDtos.OtpRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("OTP sent to your mobile number", authService.requestMobileOtp(req.getPhone())));
    }

    @PostMapping("/otp/verify")
    @Operation(summary = "Verify mobile OTP and sign in (auto-creates customer account on first login)")
    public ResponseEntity<ApiResponse<AuthDtos.AuthResponse>> verifyOtp(@Valid @RequestBody AuthDtos.OtpVerifyRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Signed in with mobile number", authService.verifyMobileOtp(req)));
    }

    @PostMapping("/refresh")
    @Operation(summary = "Rotate refresh token and issue new access token")
    public ResponseEntity<ApiResponse<AuthDtos.AuthResponse>> refresh(@Valid @RequestBody AuthDtos.RefreshRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(authService.refresh(req)));
    }

    @PostMapping("/logout")
    @Operation(summary = "Revoke active refresh token session")
    public ResponseEntity<ApiResponse<Void>> logout(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody(required = false) Map<String, String> body
    ) {
        String rt = body != null ? body.get("refreshToken") : null;
        authService.logout(principal != null ? principal.getId() : null, rt);
        return ResponseEntity.ok(ApiResponse.ok("Logged out successfully", null));
    }

    @PostMapping("/forgot-password")
    @Operation(summary = "Request a password reset link")
    public ResponseEntity<ApiResponse<Void>> forgotPassword(@Valid @RequestBody AuthDtos.ForgotPasswordRequest req) {
        authService.requestPasswordReset(req.getEmail());
        return ResponseEntity.ok(ApiResponse.ok("If an account exists for that email, a reset link has been sent.", null));
    }

    @PostMapping("/reset-password")
    @Operation(summary = "Reset password using an expiring token")
    public ResponseEntity<ApiResponse<Void>> resetPassword(@Valid @RequestBody AuthDtos.ResetPasswordRequest req) {
        authService.resetPassword(req);
        return ResponseEntity.ok(ApiResponse.ok("Password updated successfully. Please sign in.", null));
    }

    @GetMapping("/me")
    @Operation(summary = "Get currently authenticated user summary")
    public ResponseEntity<ApiResponse<AuthDtos.UserSummary>> me(@AuthenticationPrincipal UserPrincipal principal) {
        User user = userRepository.findById(principal.getId()).orElseThrow();
        return ResponseEntity.ok(ApiResponse.ok(authService.toSummary(user)));
    }
}
