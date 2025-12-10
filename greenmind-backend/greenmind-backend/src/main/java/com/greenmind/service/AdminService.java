package com.greenmind.service;

import com.greenmind.exception.UnauthorizedException;
import com.greenmind.model.Admin;
import com.greenmind.model.User;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component
public class AdminService {

    /**
     * Checks if the current authenticated user is an admin
     * @return true if admin, false otherwise
     */
    public boolean isAdmin() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null) {
            System.out.println("AdminService.isAdmin() - No authentication found");
            return false;
        }
        System.out.println("AdminService.isAdmin() - Principal: " + authentication.getPrincipal());
        System.out.println("AdminService.isAdmin() - Authorities: " + authentication.getAuthorities());
        boolean isAdmin = authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(authority -> authority.equals("ROLE_ADMIN"));
        System.out.println("AdminService.isAdmin() - Result: " + isAdmin);
        return isAdmin;
    }

    /**
     * Gets the current authenticated user
     * @return User object
     * @throws UnauthorizedException if not authenticated
     */
    public User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new UnauthorizedException("User not authenticated");
        }
        // The authentication principal is the email, we'll need to fetch the user
        // This is a simplified version - in production you might want to store the full user object
        throw new UnauthorizedException("User details not available in security context");
    }

    /**
     * Ensures the current user is an admin, throws exception if not
     * @throws UnauthorizedException if user is not an admin
     */
    public void ensureAdmin() {
        if (!isAdmin()) {
            throw new UnauthorizedException("Admin access required");
        }
    }
}

