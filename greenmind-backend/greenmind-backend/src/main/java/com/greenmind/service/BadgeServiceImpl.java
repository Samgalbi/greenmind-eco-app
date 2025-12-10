package com.greenmind.service;

import com.greenmind.model.Badge;
import com.greenmind.model.RegularUser;
import com.greenmind.repository.BadgeRepository;
import com.greenmind.repository.RegularUserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class BadgeServiceImpl implements BadgeService {

    private final BadgeRepository badgeRepository;
    private final RegularUserRepository regularUserRepository;

    @Override
    @Transactional
    public void assignEligibleBadges(RegularUser user) {
        // Get all badges that the user qualifies for based on their points
        List<Badge> eligibleBadges = badgeRepository.findEligibleBadges(user.getPoints());
        
        if (eligibleBadges.isEmpty()) {
            return;
        }

        // Get IDs of badges the user already has
        Set<Long> userBadgeIds = user.getBadges().stream()
                .map(Badge::getId)
                .collect(Collectors.toSet());

        // Find badges that user qualifies for but doesn't have yet
        List<Badge> newBadges = eligibleBadges.stream()
                .filter(badge -> !userBadgeIds.contains(badge.getId()))
                .collect(Collectors.toList());

        if (newBadges.isEmpty()) {
            return;
        }

        // Assign new badges to the user
        user.getBadges().addAll(newBadges);
        regularUserRepository.save(user);

        log.info("Assigned {} new badge(s) to user {} (ID: {})", 
                newBadges.size(), user.getEmail(), user.getId());
    }

    @Override
    @Transactional(readOnly = true)
    public List<Badge> getUserBadges(Long userId) {
        RegularUser user = regularUserRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with ID: " + userId));
        return user.getBadges();
    }
}

