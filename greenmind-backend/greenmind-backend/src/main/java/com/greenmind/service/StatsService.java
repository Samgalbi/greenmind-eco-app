package com.greenmind.service;

import com.greenmind.dto.DashboardStatsResponse;
import com.greenmind.model.RegularUser;
import com.greenmind.model.User;
import com.greenmind.repository.RegularUserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.List;

@Service
@RequiredArgsConstructor
public class StatsService {

    private final RegularUserRepository regularUserRepository;

    public double getGlobalCO2Reduced() {
        return regularUserRepository.findAll().stream()
                .mapToDouble(RegularUser::getCo2Reduced)
                .sum();
    }

    public DashboardStatsResponse getDashboardStats() {
        RegularUser currentUser = getCurrentRegularUser();

        // Static weekly data for now; can be replaced with real aggregation later
        List<DashboardStatsResponse.WeeklyDataPoint> weekly = Arrays.asList(
                DashboardStatsResponse.WeeklyDataPoint.builder().day("Lun").points(45).co2(12).build(),
                DashboardStatsResponse.WeeklyDataPoint.builder().day("Mar").points(60).co2(18).build(),
                DashboardStatsResponse.WeeklyDataPoint.builder().day("Mer").points(35).co2(8).build(),
                DashboardStatsResponse.WeeklyDataPoint.builder().day("Jeu").points(80).co2(25).build(),
                DashboardStatsResponse.WeeklyDataPoint.builder().day("Ven").points(70).co2(20).build(),
                DashboardStatsResponse.WeeklyDataPoint.builder().day("Sam").points(90).co2(30).build(),
                DashboardStatsResponse.WeeklyDataPoint.builder().day("Dim").points(70).co2(22).build()
        );

        return DashboardStatsResponse.builder()
                .userPoints(currentUser.getPoints())
                .globalCO2Reduced(getGlobalCO2Reduced())
                .weeklyData(weekly)
                .build();
    }

    private RegularUser getCurrentRegularUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof User user)) {
            return new RegularUser(); // fallback for unauthenticated; should be secured upstream
        }
        if (user instanceof RegularUser regularUser) {
            return regularUser;
        }
        return new RegularUser();
    }
}

