package com.greenmind.config;

import com.greenmind.repository.UserRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Locale;

@Component
@RequiredArgsConstructor
@Slf4j
public class AdminSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    
    @PersistenceContext
    private EntityManager entityManager;

    private static final String ADMIN_EMAIL = "admin@greenmind.com";
    private static final String ADMIN_PASSWORD = "admin123";

    @Override
    @Transactional
    public void run(String... args) {
        try {
            // Check if admin already exists
            if (userRepository.existsByEmail(ADMIN_EMAIL.toLowerCase(Locale.ROOT))) {
                log.info("Admin user already exists: {}", ADMIN_EMAIL);
                return;
            }

            // Use native SQL to insert admin with all required fields
            // This avoids issues with RegularUser-specific fields that are NOT NULL
            String hashedPassword = passwordEncoder.encode(ADMIN_PASSWORD);
            String email = ADMIN_EMAIL.toLowerCase(Locale.ROOT);
            LocalDateTime now = LocalDateTime.now();
            
            String sql = "INSERT INTO users (email, password, role, created_at, user_type, " +
                        "name, surname, address, date_naissance, email_verified, points, level, co2reduced, current_streak) " +
                        "VALUES (?, ?, ?, ?, 'ADMIN', 'Admin', '', '', CURDATE(), 1, 0, 0, 0.0, 0)";
            
            int result = entityManager.createNativeQuery(sql)
                    .setParameter(1, email)
                    .setParameter(2, hashedPassword)
                    .setParameter(3, "ADMIN")
                    .setParameter(4, now)
                    .executeUpdate();
            
            if (result > 0) {
                log.info("Admin user created successfully: {}", ADMIN_EMAIL);
                log.info("Admin credentials - Email: {}, Password: {}", ADMIN_EMAIL, ADMIN_PASSWORD);
            } else {
                log.warn("Failed to create admin user");
            }
        } catch (Exception e) {
            log.error("Failed to create admin user: {}", e.getMessage(), e);
        }
    }
}

