package com.greenmind.dto;

import com.greenmind.model.Difficulty;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.List;

@Data
public class QuizRequest {
    @NotBlank(message = "Quiz title is required")
    private String title;

    @NotNull(message = "Category ID is required")
    private Long categoryId;

    @NotNull(message = "Difficulty is required")
    private Difficulty difficulty;

    @NotNull(message = "Reward points are required")
    @Min(value = 0, message = "Reward points must be 0 or greater")
    private Integer rewardPoints;

    @NotNull(message = "CO2 impact is required")
    @Min(value = 0, message = "CO2 impact must be 0 or greater")
    private Double co2Impact;

    @NotEmpty(message = "At least one question is required")
    @Valid
    private List<QuestionRequest> questions;
}

