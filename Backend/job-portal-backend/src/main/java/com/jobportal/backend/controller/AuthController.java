
package com.jobportal.backend.controller;

import org.springframework.web.bind.annotation.*;

import com.jobportal.backend.dto.LoginRequestDTO;
import com.jobportal.backend.dto.LoginResponseDTO;
import com.jobportal.backend.dto.ChangePasswordRequestDTO;
import com.jobportal.backend.service.AuthService;
import com.jobportal.backend.security.TokenBlacklistService;

import org.springframework.security.core.Authentication;

import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final TokenBlacklistService tokenBlacklistService;

    public AuthController(
            AuthService authService,
            TokenBlacklistService tokenBlacklistService) {

        this.authService = authService;
        this.tokenBlacklistService = tokenBlacklistService;
    }

    @PostMapping("/login")
    public LoginResponseDTO login(
            @RequestBody LoginRequestDTO request) {

        return authService.login(request);
    }

    @PostMapping("/change-password")
    public String changePassword(
            Authentication authentication,
            @RequestBody ChangePasswordRequestDTO request) {

        authService.changePassword(
                authentication.getName(),
                request
        );

        return "Password changed successfully!";
    }

    @PostMapping("/logout")
    public String logout(
            Authentication authentication,
            HttpServletRequest request) {

        String authorizationHeader =
                request.getHeader("Authorization");

        if (authorizationHeader != null
                && authorizationHeader.startsWith("Bearer ")) {

            String token = authorizationHeader.substring(7);

            tokenBlacklistService.blacklistToken(token);
        }

        return "Logout successful for user: "
                + authentication.getName();
    }
}
