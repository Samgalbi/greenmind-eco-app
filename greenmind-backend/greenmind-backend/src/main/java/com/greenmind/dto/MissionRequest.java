package com.greenmind.dto;

import com.greenmind.model.Difficulty;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class MissionRequest {
    @NotBlank(message = "Mission title is required")
    private String title;

    @NotBlank(message = "Mission description is required")
    private String description;

    @NotNull(message = "Category ID is required")
    private Long categoryId;

    @NotNull(message = "Duration is required")
    @Min(value = 1, message = "Duration must be at least 1 day")
    private Integer duration;

    @NotNull(message = "Points are required")
    @Min(value = 1, message = "Points must be greater than 0")
    private Integer points;

    @NotNull(message = "CO2 impact is required")
    @Min(value = 0, message = "CO2 impact must be 0 or greater")
    private Double co2Impact;

    @NotNull(message = "Difficulty is required")
    private Difficulty difficulty;
}

