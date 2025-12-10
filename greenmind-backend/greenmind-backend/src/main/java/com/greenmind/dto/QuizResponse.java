package com.greenmind.dto;

import com.greenmind.model.Difficulty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QuizResponse {
    private Long id;
    private String title;
    private CategoryResponse category;
    private Difficulty difficulty;
    private Integer rewardPoints;
    private Double co2Impact;
    private LocalDateTime createdAt;
    private List<QuestionResponse> questions;
}

