package com.greenmind.service;

import com.greenmind.dto.CategoryResponse;
import com.greenmind.dto.MissionRequest;
import com.greenmind.dto.MissionResponse;
import com.greenmind.exception.NotFoundException;
import com.greenmind.exception.ValidationException;
import com.greenmind.model.Category;
import com.greenmind.model.Mission;
import com.greenmind.repository.CategoryRepository;
import com.greenmind.repository.MissionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MissionService {

    private final MissionRepository missionRepository;
    private final CategoryRepository categoryRepository;

    @Transactional(readOnly = true)
    public List<MissionResponse> getAllMissions() {
        return missionRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public MissionResponse getMissionById(Long id) {
        Mission mission = missionRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Mission not found with ID: " + id));
        return toResponse(mission);
    }

    @Transactional
    public MissionResponse createMission(MissionRequest request) {
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new NotFoundException("Category not found with ID: " + request.getCategoryId()));

        validateMissionRequest(request);

        Mission mission = new Mission();
        mission.setTitle(request.getTitle());
        mission.setDescription(request.getDescription());
        mission.setCategory(category);
        mission.setDuration(request.getDuration());
        mission.setPoints(request.getPoints());
        mission.setCo2Impact(request.getCo2Impact());
        mission.setDifficulty(request.getDifficulty());

        mission = missionRepository.save(mission);
        return toResponse(mission);
    }

    @Transactional
    public MissionResponse updateMission(Long id, MissionRequest request) {
        Mission mission = missionRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Mission not found with ID: " + id));

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new NotFoundException("Category not found with ID: " + request.getCategoryId()));

        validateMissionRequest(request);

        mission.setTitle(request.getTitle());
        mission.setDescription(request.getDescription());
        mission.setCategory(category);
        mission.setDuration(request.getDuration());
        mission.setPoints(request.getPoints());
        mission.setCo2Impact(request.getCo2Impact());
        mission.setDifficulty(request.getDifficulty());

        mission = missionRepository.save(mission);
        return toResponse(mission);
    }

    @Transactional
    public void deleteMission(Long id) {
        Mission mission = missionRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Mission not found with ID: " + id));
        missionRepository.delete(mission);
    }

    private void validateMissionRequest(MissionRequest request) {
        if (request.getDuration() == null || request.getDuration() < 1) {
            throw new ValidationException("Duration must be at least 1 day");
        }
        if (request.getPoints() == null || request.getPoints() < 1) {
            throw new ValidationException("Points must be greater than 0");
        }
        if (request.getCo2Impact() == null || request.getCo2Impact() < 0) {
            throw new ValidationException("CO2 impact must be 0 or greater");
        }
    }

    private MissionResponse toResponse(Mission mission) {
        return MissionResponse.builder()
                .id(mission.getId())
                .title(mission.getTitle())
                .description(mission.getDescription())
                .category(CategoryResponse.builder()
                        .id(mission.getCategory().getId())
                        .name(mission.getCategory().getName())
                        .build())
                .duration(mission.getDuration())
                .points(mission.getPoints())
                .co2Impact(mission.getCo2Impact())
                .difficulty(mission.getDifficulty())
                .build();
    }
}

