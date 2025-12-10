package com.greenmind.dto;

import com.greenmind.model.UserMission;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * DTO for user mission progress response
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserMissionResponse {
    
    private Long id;
    private Long missionId;
    private String missionTitle;
    private String missionDescription;
    private Integer missionDuration;
    private Integer missionPoints;
    private Double missionCo2Impact;
    private String missionDifficulty;
    private String categoryName;
    private Long userId;
    private String userName;
    private String userEmail;
    private Integer progress;
    private String status;
    private LocalDateTime startedAt;
    private LocalDateTime completedAt;
    private Integer progressPercentage; // Calculated: (progress / duration) * 100
    
    public static UserMissionResponse fromEntity(UserMission userMission) {
        UserMissionResponse.UserMissionResponseBuilder builder = UserMissionResponse.builder()
                .id(userMission.getId())
                .missionId(userMission.getMission().getId())
                .missionTitle(userMission.getMission().getTitle())
                .missionDescription(userMission.getMission().getDescription())
                .missionDuration(userMission.getMission().getDuration())
                .missionPoints(userMission.getMission().getPoints())
                .missionCo2Impact(userMission.getMission().getCo2Impact())
                .missionDifficulty(userMission.getMission().getDifficulty().name())
                .categoryName(userMission.getMission().getCategory().getName())
                .userId(userMission.getUser().getId())
                .userName(userMission.getUser().getName() + " " + userMission.getUser().getSurname())
                .userEmail(userMission.getUser().getEmail())
                .progress(userMission.getProgress())
                .status(userMission.getStatus().name())
                .startedAt(userMission.getStartedAt())
                .completedAt(userMission.getCompletedAt());
        
        // Calculate progress percentage
        if (userMission.getMission().getDuration() != null && userMission.getMission().getDuration() > 0) {
            int percentage = Math.min(100, (userMission.getProgress() * 100) / userMission.getMission().getDuration());
            builder.progressPercentage(percentage);
        } else {
            builder.progressPercentage(0);
        }
        
        return builder.build();
    }
}

