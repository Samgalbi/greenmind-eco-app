package com.greenmind.service;

import com.greenmind.model.Badge;
import com.greenmind.model.RegularUser;

import java.util.List;

public interface BadgeService {
    /**
     * Automatically assign badges to a user based on their current points
     * This method checks all badges and assigns any that the user qualifies for
     * but doesn't already have
     */
    void assignEligibleBadges(RegularUser user);
    
    /**
     * Get all badges that a user has earned
     */
    List<Badge> getUserBadges(Long userId);
}

