package com.skillswap.config;

import java.io.IOException;
import java.time.Instant;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import com.skillswap.repository.UserRepository;
import com.skillswap.security.JwtAuthFilter;
import com.skillswap.security.JwtService;

import jakarta.servlet.http.HttpServletResponse;

/**
 * The security rules of the whole API:
 *  - PUBLIC: register, login, ping
 *  - EVERYTHING ELSE needs a valid JWT
 *  - No sessions, no cookies: every request carries its own token
 */
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http,
                                                   JwtService jwtService,
                                                   UserRepository userRepository) throws Exception {
        http
                // Use the CorsConfigurationSource bean from CorsConfig
                .cors(Customizer.withDefaults())
                // CSRF protects cookie-based logins. We use a token header instead, so we turn it off.
                .csrf(csrf -> csrf.disable())
                .formLogin(form -> form.disable())
                .httpBasic(basic -> basic.disable())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        // "/error" must stay open, otherwise real errors get hidden behind a 401
                        .requestMatchers("/api/auth/**", "/api/ping", "/error").permitAll()
                        .anyRequest().authenticated())
                // Return JSON (not an HTML page) when login is missing or access is not allowed
                .exceptionHandling(exceptions -> exceptions
                        .authenticationEntryPoint((request, response, ex) ->
                                writeError(response, 401, "Unauthorized", "Please log in to continue."))
                        .accessDeniedHandler((request, response, ex) ->
                                writeError(response, 403, "Forbidden", "You do not have permission to do that.")))
                // Check the JWT before Spring's own login filter would run
                .addFilterBefore(new JwtAuthFilter(jwtService, userRepository),
                        UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    /** BCrypt turns a password into a one-way hash. Even we cannot turn it back. */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    /**
     * We log people in ourselves (AuthService), so Spring's built-in "user" with a random
     * password is not wanted. Defining this bean switches that default off.
     */
    @Bean
    public UserDetailsService userDetailsService() {
        return username -> {
            throw new UsernameNotFoundException("Login is handled by AuthService");
        };
    }

    private static void writeError(HttpServletResponse response, int status, String error, String message)
            throws IOException {
        response.setStatus(status);
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        response.getWriter().write(String.format(
                "{\"timestamp\":\"%s\",\"status\":%d,\"error\":\"%s\",\"message\":\"%s\"}",
                Instant.now(), status, error, message));
    }
}
