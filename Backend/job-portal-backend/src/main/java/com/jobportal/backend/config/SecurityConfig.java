
package com.jobportal.backend.config;

import java.util.Arrays;

import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import com.jobportal.backend.security.JwtAuthenticationFilter;

import jakarta.servlet.DispatcherType;

@Configuration
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();

        configuration.setAllowedOrigins(
            Arrays.asList("http://localhost:5173")
        );

        configuration.setAllowedMethods(
            Arrays.asList("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
        );

        configuration.setAllowedHeaders(Arrays.asList("*"));

        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", configuration);

        return source;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception {

        http
            .cors(Customizer.withDefaults())

            .csrf(AbstractHttpConfigurer::disable)

            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )

            .authorizeHttpRequests(auth -> auth

                .dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()

                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                .requestMatchers("/api/auth/change-password").authenticated()

                .requestMatchers("/api/auth/logout").authenticated()

             // Public user registration
                .requestMatchers(HttpMethod.POST, "/api/users").permitAll()
                
                .requestMatchers(
                    "/api/auth/**",
                    "/swagger-ui/**",
                    "/swagger-ui.html",
                    "/v3/api-docs/**"
                ).permitAll()

                .requestMatchers("/api/admin/**").hasRole("ADMIN")

                .requestMatchers("/api/recruiter/**").hasRole("RECRUITER")

                .requestMatchers("/api/job-seeker/**").hasRole("JOB_SEEKER")

             // Job Application security
                .requestMatchers(HttpMethod.POST, "/api/job-applications")
                    .hasRole("JOB_SEEKER")
                    
                    .requestMatchers(
                    	    HttpMethod.POST,
                    	    "/api/job-applications/*/resume"
                    	).hasRole("JOB_SEEKER")
                    
                    .requestMatchers(
                    	    HttpMethod.GET,
                    	    "/api/job-applications/*/resume"
                    	).hasAnyRole("JOB_SEEKER", "RECRUITER", "ADMIN")    

                .requestMatchers(HttpMethod.GET, "/api/job-applications/job-seeker/*")
                    .hasRole("JOB_SEEKER")

                .requestMatchers(HttpMethod.GET, "/api/job-applications/job/*")
                    .hasAnyRole("RECRUITER", "ADMIN")

                .requestMatchers(HttpMethod.GET, "/api/job-applications")
                    .hasRole("ADMIN")

                .requestMatchers(HttpMethod.PUT, "/api/job-applications/*/status")
                    .hasAnyRole("RECRUITER", "ADMIN")
                
                    
                    
                    .requestMatchers(
                    	    HttpMethod.PUT,
                    	    "/api/job-applications/*/withdraw"
                    	).hasRole("JOB_SEEKER")
                    
             // Interview Management Permissions


.requestMatchers(
    HttpMethod.GET,
    "/api/interviews/job-seeker/*"
).hasRole("JOB_SEEKER")

                .requestMatchers(
                    HttpMethod.POST,
                    "/api/interviews"
                ).hasAnyRole("RECRUITER", "ADMIN")

                .requestMatchers(
                    HttpMethod.GET,
                    "/api/interviews"
                ).hasAnyRole("RECRUITER", "ADMIN")

                .requestMatchers(
                    HttpMethod.GET,
                    "/api/interviews/*",
                    "/api/interviews/application/*"
                ).hasAnyRole("RECRUITER", "ADMIN")

                .requestMatchers(
                    HttpMethod.PUT,
                    "/api/interviews/*/status",
                    "/api/interviews/*/feedback"
                ).hasAnyRole("RECRUITER", "ADMIN")

                .requestMatchers(
                    HttpMethod.DELETE,
                    "/api/interviews/*"
                ).hasAnyRole("RECRUITER", "ADMIN")
                
             // Job Seeker Profile security

                .requestMatchers(HttpMethod.POST, "/api/job-seeker-profiles")
                    .hasAnyRole("JOB_SEEKER", "ADMIN")

                .requestMatchers(HttpMethod.GET, "/api/job-seeker-profiles")
                    .hasRole("ADMIN")

                .requestMatchers(HttpMethod.GET, "/api/job-seeker-profiles/user/*")
                    .hasAnyRole("JOB_SEEKER", "ADMIN")

                .requestMatchers(HttpMethod.PUT, "/api/job-seeker-profiles/user/*")
                    .hasAnyRole("JOB_SEEKER", "ADMIN")

                .requestMatchers(HttpMethod.GET, "/api/job-seeker-profiles/profile/*/resume")
                    .hasAnyRole("RECRUITER", "ADMIN")

                .requestMatchers(HttpMethod.POST, "/api/job-seeker-profiles/profile/*/resume")
                    .hasRole("JOB_SEEKER")

                .requestMatchers(HttpMethod.GET, "/api/job-seeker-profiles/profile/*")
                    .hasAnyRole("RECRUITER", "ADMIN")
                
                    .requestMatchers(
                    	    HttpMethod.GET,
                    	    "/api/users",
                    	    "/api/users/**"
                    	).hasRole("ADMIN")

                    	.requestMatchers(
                    	    HttpMethod.PUT,
                    	    "/api/users/**"
                    	).hasRole("ADMIN")

                    	.requestMatchers(
                    	    HttpMethod.DELETE,
                    	    "/api/users/**"
                    	).hasRole("ADMIN")    
                    
                .anyRequest().authenticated()
            )

            .exceptionHandling(exception -> exception

                .authenticationEntryPoint((request, response, authException) ->
                    response.sendError(
                        HttpStatus.UNAUTHORIZED.value(),
                        "Unauthorized - Please provide a valid JWT token"
                    )
                )

                .accessDeniedHandler((request, response, accessDeniedException) ->
                    response.sendError(
                        HttpStatus.FORBIDDEN.value(),
                        "Forbidden - You do not have permission to access this resource"
                    )
                )
            )

           

            .addFilterBefore(
                jwtAuthenticationFilter,
                UsernamePasswordAuthenticationFilter.class
            );

        return http.build();
    }

    @Bean
    public FilterRegistrationBean<JwtAuthenticationFilter>
            jwtFilterRegistration(JwtAuthenticationFilter filter) {

        FilterRegistrationBean<JwtAuthenticationFilter> registration =
                new FilterRegistrationBean<>(filter);

        registration.setEnabled(false);

        return registration;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
