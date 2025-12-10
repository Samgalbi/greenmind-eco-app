package com.greenmind.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TipResponse {
    private Long id;
    private String title;
    private CategoryResponse category;
    private String description;
    private Integer likes;
    private LocalDateTime createdAt;
}

