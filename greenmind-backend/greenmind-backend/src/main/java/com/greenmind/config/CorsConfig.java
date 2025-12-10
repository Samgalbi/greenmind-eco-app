package com.greenmind.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * CORS configuration is handled by SecurityConfig.corsConfigurationSource()
 * This class is kept for backward compatibility but is effectively disabled
 * to avoid conflicts with Spring Security's CORS configuration.
 */
@Configuration
public class CorsConfig implements WebMvcConfigurer {
    
    // CORS is configured in SecurityConfig to avoid conflicts
    // This method is intentionally empty
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        // CORS configuration is handled by SecurityConfig.corsConfigurationSource()
    }
}
