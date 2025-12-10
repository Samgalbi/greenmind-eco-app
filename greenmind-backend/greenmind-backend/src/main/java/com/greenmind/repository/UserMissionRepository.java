package com.greenmind.repository;

import com.greenmind.model.Mission;
import com.greenmind.model.RegularUser;
import com.greenmind.model.UserMission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserMissionRepository extends JpaRepository<UserMission, Long> {
    
    /**
     * Find user mission by user and mission
     */
    Optional<UserMission> findByUserAndMission(RegularUser user, Mission mission);
    
    /**
     * Find all user missions for a specific user
     */
    List<UserMission> findByUser(RegularUser user);
    
    /**
     * Find all user missions for a specific mission
     */
    List<UserMission> findByMission(Mission mission);
    
    /**
     * Check if user has already started a mission
     */
    boolean existsByUserAndMission(RegularUser user, Mission mission);
    
    /**
     * Get all user missions with user and mission details for admin
     */
    @Query("SELECT um FROM UserMission um " +
           "JOIN FETCH um.user u " +
           "JOIN FETCH um.mission m " +
           "JOIN FETCH m.category c " +
           "ORDER BY um.startedAt DESC")
    List<UserMission> findAllWithDetails();
    
    /**
     * Get user missions for a specific mission with user details
     */
    @Query("SELECT um FROM UserMission um " +
           "JOIN FETCH um.user u " +
           "WHERE um.mission.id = :missionId " +
           "ORDER BY um.progress DESC, um.startedAt DESC")
    List<UserMission> findByMissionIdWithUserDetails(@Param("missionId") Long missionId);
    
    /**
     * Get user missions for a specific user with mission details
     */
    @Query("SELECT um FROM UserMission um " +
           "JOIN FETCH um.mission m " +
           "JOIN FETCH m.category c " +
           "WHERE um.user.id = :userId " +
           "ORDER BY um.startedAt DESC")
    List<UserMission> findByUserIdWithMissionDetails(@Param("userId") Long userId);
}

