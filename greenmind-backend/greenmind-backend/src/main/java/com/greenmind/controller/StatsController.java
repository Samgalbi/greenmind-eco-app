package com.greenmind.controller;

import com.greenmind.dto.DashboardStatsResponse;
import com.greenmind.service.StatsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/stats")
@RequiredArgsConstructor
public class StatsController {

    private final StatsService statsService;

    @GetMapping("/global-co2")
    public ResponseEntity<Map<String, Double>> getGlobalCo2() {
        return ResponseEntity.ok(Map.of("totalCO2Reduced", statsService.getGlobalCO2Reduced()));
    }

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardStatsResponse> getDashboardStats() {
        return ResponseEntity.ok(statsService.getDashboardStats());
    }
}

