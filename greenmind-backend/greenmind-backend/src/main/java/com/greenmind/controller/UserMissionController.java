package com.greenmind.controller;

import com.greenmind.dto.UserMissionRequest;
import com.greenmind.dto.UserMissionResponse;
import com.greenmind.service.UserMissionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Controller for regular users to manage their mission progress
 */
@RestController
@RequestMapping("/api/user-missions")
@RequiredArgsConstructor
public class UserMissionController {

    private final UserMissionService userMissionService;

    /**
     * Start a mission
     */
    @PostMapping("/start/{missionId}")
    public ResponseEntity<UserMissionResponse> startMission(@PathVariable Long missionId) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(userMissionService.startMission(missionId));
    }

    /**
     * Update progress on a mission
     */
    @PutMapping("/progress/{missionId}")
    public ResponseEntity<UserMissionResponse> updateProgress(
            @PathVariable Long missionId,
            @Valid @RequestBody UserMissionRequest request) {
        if (!missionId.equals(request.getMissionId())) {
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.ok(userMissionService.updateProgress(missionId, request.getProgress()));
    }

    /**
     * Get all missions with progress for current user
     */
    @GetMapping
    public ResponseEntity<List<UserMissionResponse>> getUserMissions() {
        return ResponseEntity.ok(userMissionService.getUserMissions());
    }

    /**
     * Get a specific user mission by mission ID
     */
    @GetMapping("/mission/{missionId}")
    public ResponseEntity<UserMissionResponse> getUserMission(@PathVariable Long missionId) {
        return ResponseEntity.ok(userMissionService.getUserMission(missionId));
    }

    /**
     * Complete a mission
     */
    @PostMapping("/complete/{missionId}")
    public ResponseEntity<UserMissionResponse> completeMission(@PathVariable Long missionId) {
        return ResponseEntity.ok(userMissionService.completeMission(missionId));
    }
}

