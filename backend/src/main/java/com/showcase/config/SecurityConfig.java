package com.showcase.config;

import com.showcase.security.JwtAuthenticationFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .sessionManagement(session ->
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                // Public endpoints
                .requestMatchers("/api/auth/**").permitAll()
                .requestMatchers("/actuator/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/components/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/categories/**").permitAll()

                // Component management — CONTRIBUTOR and ADMIN
                .requestMatchers(HttpMethod.POST, "/api/components/**")
                    .hasAnyRole("CONTRIBUTOR", "ADMIN")
                .requestMatchers(HttpMethod.PUT, "/api/components/**")
                    .hasAnyRole("CONTRIBUTOR", "ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/api/components/**")
                    .hasRole("ADMIN")

                // Category management — ADMIN only
                .requestMatchers(HttpMethod.POST, "/api/categories/**")
                    .hasRole("ADMIN")
                .requestMatchers(HttpMethod.PUT, "/api/categories/**")
                    .hasRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/api/categories/**")
                    .hasRole("ADMIN")

                // User management — ADMIN only
                .requestMatchers("/api/users/**").hasRole("ADMIN")

                // Ratings — authenticated users
                .requestMatchers(HttpMethod.POST, "/api/ratings/**").authenticated()

                // Everything else requires authentication
                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtAuthenticationFilter,
                    UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration authConfig) throws Exception {
        return authConfig.getAuthenticationManager();
    }
}
