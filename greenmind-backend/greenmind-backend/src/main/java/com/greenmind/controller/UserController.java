package com.greenmind.controller;

import com.greenmind.dto.CreateUserRequest;
import com.greenmind.dto.UpdatePointsRequest;
import com.greenmind.dto.UpdateUserRequest;
import com.greenmind.dto.UserResponse;
import com.greenmind.dto.UserStatsResponse;
import com.greenmind.exception.BadRequestException;
import com.greenmind.exception.NotFoundException;
import com.greenmind.model.Admin;
import com.greenmind.model.RegularUser;
import com.greenmind.model.User;
import com.greenmind.repository.RegularUserRepository;
import com.greenmind.repository.UserRepository;
import com.greenmind.service.AdminService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;
    private final RegularUserRepository regularUserRepository;
    private final PasswordEncoder passwordEncoder;
    private final AdminService adminService;

    @GetMapping("/profile")
    public ResponseEntity<UserResponse> getProfile() {
        User user = getCurrentUser();
        return ResponseEntity.ok(toResponse(user));
    }

    @GetMapping("/stats")
    public ResponseEntity<UserStatsResponse> getUserStats() {
        RegularUser user = ensureRegular(getCurrentUser());
        return ResponseEntity.ok(UserStatsResponse.builder()
                .missionsCompleted(user.getCurrentStreak()) // placeholder mapping
                .quizzesCompleted(user.getQuizAttempts() != null ? user.getQuizAttempts().size() : 0)
                .currentStreak(user.getCurrentStreak())
                .level(user.getLevel())
                .points(user.getPoints())
                .co2Reduced(user.getCo2Reduced())
                .build());
    }

    @PutMapping("/points")
    public ResponseEntity<UserResponse> updatePoints(@Valid @RequestBody UpdatePointsRequest request) {
        RegularUser user = ensureRegular(getCurrentUser());
        user.setPoints(request.getPoints());
        regularUserRepository.save(user);
        return ResponseEntity.ok(toResponse(user));
    }

    // --- Admin endpoints ---
    @GetMapping
    public ResponseEntity<List<UserResponse>> getAllUsers() {
        adminService.ensureAdmin();
        List<UserResponse> users = userRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
        return ResponseEntity.ok(users);
    }

    @GetMapping("/{id}")
    public ResponseEntity<UserResponse> getUser(@PathVariable Long id) {
        adminService.ensureAdmin();
        User user = userRepository.findById(id).orElseThrow(() -> new NotFoundException("User not found"));
        return ResponseEntity.ok(toResponse(user));
    }

    @PostMapping
    public ResponseEntity<UserResponse> createUser(@Valid @RequestBody CreateUserRequest request) {
        adminService.ensureAdmin();
        String email = request.getEmail().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmail(email)) {
            throw new BadRequestException("Email already exists");
        }

        RegularUser user = new RegularUser();
        user.setEmail(email);
        user.setName(request.getName());
        user.setSurname(request.getSurname() != null ? request.getSurname() : "");
        user.setAddress(request.getAddress() != null ? request.getAddress() : "");
        user.setDateNaissance(java.time.LocalDate.now());
        user.setPassword(passwordEncoder.encode("TempPass123!"));
        regularUserRepository.save(user);
        return ResponseEntity.ok(toResponse(user));
    }

    @PutMapping("/{id}")
    public ResponseEntity<UserResponse> updateUser(@PathVariable Long id, @Valid @RequestBody UpdateUserRequest request) {
        adminService.ensureAdmin();
        RegularUser user = regularUserRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("User not found"));
        user.setName(request.getName());
        user.setSurname(request.getSurname() != null ? request.getSurname() : "");
        user.setAddress(request.getAddress() != null ? request.getAddress() : "");
        user.setEmail(request.getEmail().toLowerCase(Locale.ROOT));
        regularUserRepository.save(user);
        return ResponseEntity.ok(toResponse(user));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        adminService.ensureAdmin();
        if (!userRepository.existsById(id)) {
            throw new NotFoundException("User not found");
        }
        userRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || authentication.getPrincipal() == null || !(authentication.getPrincipal() instanceof User)) {
            throw new BadRequestException("No authenticated user");
        }
        return (User) authentication.getPrincipal();
    }

    private RegularUser ensureRegular(User user) {
        if (user instanceof RegularUser) {
            return (RegularUser) user;
        }
        throw new BadRequestException("Operation allowed for regular users only");
    }

    private UserResponse toResponse(User user) {
        if (user instanceof RegularUser ru) {
            return UserResponse.builder()
                    .id(ru.getId())
                    .name(ru.getName())
                    .surname(ru.getSurname())
                    .address(ru.getAddress())
                    .email(ru.getEmail())
                    .role(ru.getRole())
                    .points(ru.getPoints())
                    .level(ru.getLevel())
                    .co2Reduced(ru.getCo2Reduced())
                    .currentStreak(ru.getCurrentStreak())
                    .createdAt(ru.getCreatedAt())
                    .build();
        }
        if (user instanceof Admin admin) {
            return UserResponse.builder()
                    .id(admin.getId())
                    .name("Admin")
                    .surname("")
                    .address("")
                    .email(admin.getEmail())
                    .role(admin.getRole())
                    .points(0)
                    .level(0)
                    .co2Reduced(0.0)
                    .currentStreak(0)
                    .createdAt(admin.getCreatedAt())
                    .build();
        }
        return UserResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .role(user.getRole())
                .createdAt(user.getCreatedAt())
                .build();
    }
}

