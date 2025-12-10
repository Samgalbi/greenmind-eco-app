package com.greenmind.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class UserStatsResponse {
    private Integer missionsCompleted;
    private Integer quizzesCompleted;
    private Integer currentStreak;
    private Integer level;
    private Integer points;
    private Double co2Reduced;
}

