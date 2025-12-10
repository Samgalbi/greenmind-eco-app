package com.greenmind.dto;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class DashboardStatsResponse {
    private Integer userPoints;
    private Double globalCO2Reduced;
    private List<WeeklyDataPoint> weeklyData;

    @Data
    @Builder
    public static class WeeklyDataPoint {
        private String day;
        private Integer points;
        private Integer co2;
    }
}

