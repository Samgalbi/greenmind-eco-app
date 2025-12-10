package com.greenmind.security;

import com.greenmind.model.User;
import com.greenmind.repository.UserRepository;
import com.greenmind.service.TokenService;
import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Component
@RequiredArgsConstructor
public class TokenAuthenticationFilter extends OncePerRequestFilter {

    private final TokenService tokenService;
    private final UserRepository userRepository;

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        // Skip authentication for OPTIONS requests (CORS preflight)
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            filterChain.doFilter(request, response);
            return;
        }

        String authHeader = request.getHeader("Authorization");

        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            try {
                String token = authHeader.substring(7);
                Optional<Claims> claimsOpt = tokenService.validate(token);
                if (claimsOpt.isPresent()) {
                    Claims claims = claimsOpt.get();
                    Long userId = Long.parseLong(claims.getSubject());
                    userRepository.findById(userId)
                            .ifPresent(user -> setAuthentication(user, claims));
                }
            } catch (Exception e) {
                // Log token validation errors but don't block the request
                // Spring Security will handle unauthorized requests
                System.err.println("Token validation error: " + e.getMessage());
            }
        }

        filterChain.doFilter(request, response);
    }

    private void setAuthentication(User user, Claims claims) {
        List<SimpleGrantedAuthority> authorities = new ArrayList<>();

        String roleClaim = claims.get("role", String.class);
        if ("ADMIN".equalsIgnoreCase(roleClaim) || "ADMIN".equalsIgnoreCase(user.getRole())) {
            authorities.add(new SimpleGrantedAuthority("ROLE_ADMIN"));
        }
        authorities.add(new SimpleGrantedAuthority("ROLE_USER"));
        
        UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                user,
                null,
                authorities
        );
        SecurityContextHolder.getContext().setAuthentication(authentication);
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getRequestURI();
        return path != null && path.startsWith("/api/auth");
    }
}
