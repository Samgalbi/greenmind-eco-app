package com.greenmind.service;

import com.greenmind.dto.MissionProgressStatsResponse;
import com.greenmind.dto.UserMissionRequest;
import com.greenmind.dto.UserMissionResponse;
import com.greenmind.exception.BadRequestException;
import com.greenmind.exception.NotFoundException;
import com.greenmind.exception.UnauthorizedException;
import com.greenmind.model.Mission;
import com.greenmind.model.RegularUser;
import com.greenmind.model.User;
import com.greenmind.model.UserMission;
import com.greenmind.repository.MissionRepository;
import com.greenmind.repository.RegularUserRepository;
import com.greenmind.repository.UserMissionRepository;
import com.greenmind.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserMissionServiceImpl implements UserMissionService {

    private final UserMissionRepository userMissionRepository;
    private final MissionRepository missionRepository;
    private final RegularUserRepository regularUserRepository;
    private final UserRepository userRepository;

    /**
     * Get current authenticated regular user
     */
    private RegularUser getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || authentication.getName() == null) {
            throw new UnauthorizedException("User not authenticated");
        }

        String email = authentication.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UnauthorizedException("User not found"));

        if (!(user instanceof RegularUser)) {
            throw new UnauthorizedException("Only regular users can perform this action");
        }

        return (RegularUser) user;
    }

    @Override
    @Transactional
    public UserMissionResponse startMission(Long missionId) {
        RegularUser user = getCurrentUser();
        Mission mission = missionRepository.findById(missionId)
                .orElseThrow(() -> new NotFoundException("Mission not found with ID: " + missionId));

        // Check if user already started this mission
        if (userMissionRepository.existsByUserAndMission(user, mission)) {
            throw new BadRequestException("Mission already started");
        }

        UserMission userMission = new UserMission();
        userMission.setUser(user);
        userMission.setMission(mission);
        userMission.setProgress(0);
        userMission.setStatus(UserMission.Status.NOT_STARTED);
        userMission.setStartedAt(LocalDateTime.now());

        userMission = userMissionRepository.save(userMission);
        log.info("User {} started mission {}", user.getEmail(), mission.getTitle());

        return UserMissionResponse.fromEntity(userMission);
    }

    @Override
    @Transactional
    public UserMissionResponse updateProgress(Long missionId, Integer progress) {
        RegularUser user = getCurrentUser();
        Mission mission = missionRepository.findById(missionId)
                .orElseThrow(() -> new NotFoundException("Mission not found with ID: " + missionId));

        UserMission userMission = userMissionRepository.findByUserAndMission(user, mission)
                .orElseThrow(() -> new NotFoundException("Mission not started. Please start the mission first."));

        if (progress < 0) {
            throw new BadRequestException("Progress cannot be negative");
        }

        if (progress > mission.getDuration()) {
            throw new BadRequestException("Progress cannot exceed mission duration (" + mission.getDuration() + " days)");
        }

        userMission.setProgress(progress);

        // Update status based on progress
        if (progress == 0) {
            userMission.setStatus(UserMission.Status.NOT_STARTED);
        } else if (progress >= mission.getDuration()) {
            userMission.setStatus(UserMission.Status.COMPLETED);
            userMission.setCompletedAt(LocalDateTime.now());
            // Award points and CO2 reduction
            user.setPoints(user.getPoints() + mission.getPoints());
            user.setCo2Reduced(user.getCo2Reduced() + mission.getCo2Impact());
            regularUserRepository.save(user);
            log.info("User {} completed mission {} and earned {} points", user.getEmail(), mission.getTitle(), mission.getPoints());
        } else {
            userMission.setStatus(UserMission.Status.IN_PROGRESS);
        }

        userMission = userMissionRepository.save(userMission);
        log.info("User {} updated progress on mission {} to {}/{}", user.getEmail(), mission.getTitle(), progress, mission.getDuration());

        return UserMissionResponse.fromEntity(userMission);
    }

    @Override
    @Transactional(readOnly = true)
    public List<UserMissionResponse> getUserMissions() {
        RegularUser user = getCurrentUser();
        List<UserMission> userMissions = userMissionRepository.findByUserIdWithMissionDetails(user.getId());
        return userMissions.stream()
                .map(UserMissionResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public UserMissionResponse getUserMission(Long missionId) {
        RegularUser user = getCurrentUser();
        Mission mission = missionRepository.findById(missionId)
                .orElseThrow(() -> new NotFoundException("Mission not found with ID: " + missionId));

        UserMission userMission = userMissionRepository.findByUserAndMission(user, mission)
                .orElseThrow(() -> new NotFoundException("Mission not started. Please start the mission first."));

        return UserMissionResponse.fromEntity(userMission);
    }

    @Override
    @Transactional
    public UserMissionResponse completeMission(Long missionId) {
        RegularUser user = getCurrentUser();
        Mission mission = missionRepository.findById(missionId)
                .orElseThrow(() -> new NotFoundException("Mission not found with ID: " + missionId));

        UserMission userMission = userMissionRepository.findByUserAndMission(user, mission)
                .orElseThrow(() -> new NotFoundException("Mission not started. Please start the mission first."));

        if (userMission.getStatus() == UserMission.Status.COMPLETED) {
            throw new BadRequestException("Mission already completed");
        }

        userMission.setProgress(mission.getDuration());
        userMission.setStatus(UserMission.Status.COMPLETED);
        userMission.setCompletedAt(LocalDateTime.now());

        // Award points and CO2 reduction
        user.setPoints(user.getPoints() + mission.getPoints());
        user.setCo2Reduced(user.getCo2Reduced() + mission.getCo2Impact());
        regularUserRepository.save(user);

        userMission = userMissionRepository.save(userMission);
        log.info("User {} manually completed mission {} and earned {} points", user.getEmail(), mission.getTitle(), mission.getPoints());

        return UserMissionResponse.fromEntity(userMission);
    }

    // Admin methods

    @Override
    @Transactional(readOnly = true)
    public MissionProgressStatsResponse getMissionProgressStats(Long missionId) {
        Mission mission = missionRepository.findById(missionId)
                .orElseThrow(() -> new NotFoundException("Mission not found with ID: " + missionId));

        List<UserMission> userMissions = userMissionRepository.findByMissionIdWithUserDetails(missionId);
        
        int totalUsers = userMissions.size();
        int completedUsers = (int) userMissions.stream()
                .filter(um -> um.getStatus() == UserMission.Status.COMPLETED)
                .count();
        int inProgressUsers = (int) userMissions.stream()
                .filter(um -> um.getStatus() == UserMission.Status.IN_PROGRESS)
                .count();
        int notStartedUsers = (int) userMissions.stream()
                .filter(um -> um.getStatus() == UserMission.Status.NOT_STARTED)
                .count();

        double averageProgress = userMissions.isEmpty() ? 0.0 :
                userMissions.stream()
                        .mapToInt(UserMission::getProgress)
                        .average()
                        .orElse(0.0);

        List<UserMissionResponse> userProgresses = userMissions.stream()
                .map(UserMissionResponse::fromEntity)
                .collect(Collectors.toList());

        return MissionProgressStatsResponse.builder()
                .missionId(mission.getId())
                .missionTitle(mission.getTitle())
                .totalUsers(totalUsers)
                .completedUsers(completedUsers)
                .inProgressUsers(inProgressUsers)
                .notStartedUsers(notStartedUsers)
                .averageProgress(averageProgress)
                .userProgresses(userProgresses)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public List<MissionProgressStatsResponse> getAllMissionsProgressStats() {
        List<Mission> missions = missionRepository.findAll();
        return missions.stream()
                .map(mission -> getMissionProgressStats(mission.getId()))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<UserMissionResponse> getUserProgressByUserId(Long userId) {
        RegularUser user = regularUserRepository.findById(userId)
                .orElseThrow(() -> new NotFoundException("User not found with ID: " + userId));

        List<UserMission> userMissions = userMissionRepository.findByUserIdWithMissionDetails(userId);
        return userMissions.stream()
                .map(UserMissionResponse::fromEntity)
                .collect(Collectors.toList());
    }
}

