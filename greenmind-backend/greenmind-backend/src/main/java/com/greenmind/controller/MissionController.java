package com.greenmind.controller;

import com.greenmind.dto.MissionRequest;
import com.greenmind.dto.MissionResponse;
import com.greenmind.service.AdminService;
import com.greenmind.service.MissionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/missions")
@RequiredArgsConstructor
public class MissionController {

    private final MissionService missionService;
    private final AdminService adminService;

    @GetMapping
    public ResponseEntity<List<MissionResponse>> getAllMissions() {
        return ResponseEntity.ok(missionService.getAllMissions());
    }

    @GetMapping("/{id}")
    public ResponseEntity<MissionResponse> getMissionById(@PathVariable Long id) {
        return ResponseEntity.ok(missionService.getMissionById(id));
    }

    @PostMapping
    public ResponseEntity<MissionResponse> createMission(@Valid @RequestBody MissionRequest request) {
        adminService.ensureAdmin();
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(missionService.createMission(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<MissionResponse> updateMission(
            @PathVariable Long id,
            @Valid @RequestBody MissionRequest request) {
        adminService.ensureAdmin();
        return ResponseEntity.ok(missionService.updateMission(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMission(@PathVariable Long id) {
        adminService.ensureAdmin();
        missionService.deleteMission(id);
        return ResponseEntity.noContent().build();
    }
}

