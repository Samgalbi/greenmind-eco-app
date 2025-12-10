package com.greenmind.repository;

import com.greenmind.model.Badge;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BadgeRepository extends JpaRepository<Badge, Long> {
    
    /**
     * Find all badges that require points less than or equal to the given points
     * Ordered by required points ascending
     */
    @Query("SELECT b FROM Badge b WHERE b.requiredPoints <= ?1 ORDER BY b.requiredPoints ASC")
    List<Badge> findEligibleBadges(Integer userPoints);
}

