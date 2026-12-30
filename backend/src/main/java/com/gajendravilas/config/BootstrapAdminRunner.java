package com.gajendravilas.config;

import com.gajendravilas.auth.Role;
import com.gajendravilas.auth.RoleRepository;
import com.gajendravilas.auth.User;
import com.gajendravilas.auth.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.Set;

@Slf4j
@Component
@RequiredArgsConstructor
public class BootstrapAdminRunner implements ApplicationRunner {
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.bootstrap.admin-email:admin@gajendravilas.com}")
    private String adminEmail;

    @Value("${app.bootstrap.admin-password:ChangeMe@GV1978!}")
    private String adminPassword;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (userRepository.existsByEmailIgnoreCase(adminEmail)) {
            return;
        }
        Role superAdmin = roleRepository.findByName("SUPER_ADMIN").orElse(null);
        Role admin = roleRepository.findByName("ADMIN").orElse(null);
        if (superAdmin == null || admin == null) {
            return;
        }
        User user = User.builder()
                .email(adminEmail.toLowerCase())
                .passwordHash(passwordEncoder.encode(adminPassword))
                .fullName("Gajendra Vilas Super Admin")
                .phone("+91 93459 60019")
                .emailVerified(true)
                .roles(Set.of(superAdmin, admin))
                .build();
        userRepository.save(user);
        log.info("Bootstrapped initial SUPER_ADMIN account: {}", adminEmail);
    }
}
