package com.greenmind.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

/**
 * DTO for updating user mission progress
 */
@Data
public class UserMissionRequest {
    
    @NotNull(message = "Mission ID is required")
    private Long missionId;
    
    @NotNull(message = "Progress is required")
    @Min(value = 0, message = "Progress must be 0 or greater")
    private Integer progress;
}

