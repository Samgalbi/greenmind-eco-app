package com.greenmind.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * DTO for mission progress statistics (for admin)
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MissionProgressStatsResponse {
    
    private Long missionId;
    private String missionTitle;
    private Integer totalUsers;
    private Integer completedUsers;
    private Integer inProgressUsers;
    private Integer notStartedUsers;
    private Double averageProgress;
    private List<UserMissionResponse> userProgresses;
}

