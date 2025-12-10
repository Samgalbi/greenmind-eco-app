package com.greenmind.dto;

import com.greenmind.model.Difficulty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MissionResponse {
    private Long id;
    private String title;
    private String description;
    private CategoryResponse category;
    private Integer duration;
    private Integer points;
    private Double co2Impact;
    private Difficulty difficulty;
}

