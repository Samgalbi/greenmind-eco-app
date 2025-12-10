package com.greenmind.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class UserResponse {
    private Long id;
    private String name;
    private String surname;
    private String address;
    private String email;
    private String role;
    private Integer points;
    private Integer level;
    private Double co2Reduced;
    private Integer currentStreak;
    private LocalDateTime createdAt;
}

