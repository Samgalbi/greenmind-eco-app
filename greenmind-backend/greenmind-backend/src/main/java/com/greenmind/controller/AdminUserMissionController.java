package com.greenmind.controller;

import com.greenmind.dto.MissionProgressStatsResponse;
import com.greenmind.dto.UserMissionResponse;
import com.greenmind.service.AdminService;
import com.greenmind.service.UserMissionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Controller for admin to view user mission progress
 */
@RestController
@RequestMapping("/api/admin/user-missions")
@RequiredArgsConstructor
public class AdminUserMissionController {

    private final UserMissionService userMissionService;
    private final AdminService adminService;

    /**
     * Get progress statistics for a specific mission
     */
    @GetMapping("/mission/{missionId}")
    public ResponseEntity<MissionProgressStatsResponse> getMissionProgressStats(@PathVariable Long missionId) {
        adminService.ensureAdmin();
        return ResponseEntity.ok(userMissionService.getMissionProgressStats(missionId));
    }

    /**
     * Get progress statistics for all missions
     */
    @GetMapping("/missions")
    public ResponseEntity<List<MissionProgressStatsResponse>> getAllMissionsProgressStats() {
        adminService.ensureAdmin();
        return ResponseEntity.ok(userMissionService.getAllMissionsProgressStats());
    }

    /**
     * Get all progress for a specific user
     */
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<UserMissionResponse>> getUserProgressByUserId(@PathVariable Long userId) {
        adminService.ensureAdmin();
        return ResponseEntity.ok(userMissionService.getUserProgressByUserId(userId));
    }
}

