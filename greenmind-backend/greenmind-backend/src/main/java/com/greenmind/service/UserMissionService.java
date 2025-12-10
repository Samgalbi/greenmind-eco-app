package com.greenmind.service;

import com.greenmind.dto.MissionProgressStatsResponse;
import com.greenmind.dto.UserMissionRequest;
import com.greenmind.dto.UserMissionResponse;
import com.greenmind.model.Mission;
import com.greenmind.model.RegularUser;
import com.greenmind.model.UserMission;

import java.util.List;

/**
 * Service for managing user mission progress
 */
public interface UserMissionService {
    
    /**
     * Start a mission for the current user
     */
    UserMissionResponse startMission(Long missionId);
    
    /**
     * Update progress on a mission for the current user
     */
    UserMissionResponse updateProgress(Long missionId, Integer progress);
    
    /**
     * Get all missions with progress for the current user
     */
    List<UserMissionResponse> getUserMissions();
    
    /**
     * Get a specific user mission by mission ID
     */
    UserMissionResponse getUserMission(Long missionId);
    
    /**
     * Complete a mission for the current user
     */
    UserMissionResponse completeMission(Long missionId);
    
    // Admin methods
    
    /**
     * Get all user progress for a specific mission (admin only)
     */
    MissionProgressStatsResponse getMissionProgressStats(Long missionId);
    
    /**
     * Get all progress for all missions (admin only)
     */
    List<MissionProgressStatsResponse> getAllMissionsProgressStats();
    
    /**
     * Get all progress for a specific user (admin only)
     */
    List<UserMissionResponse> getUserProgressByUserId(Long userId);
}

