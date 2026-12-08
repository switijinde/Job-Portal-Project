package com.jobportal.backend.controller;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.jobportal.backend.dto.RecruiterProfileResponseDTO;
import com.jobportal.backend.entity.RecruiterProfile;
import com.jobportal.backend.service.RecruiterProfileService;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/recruiter-profiles")
public class RecruiterProfileController {

    private final RecruiterProfileService profileService;

    public RecruiterProfileController(
            RecruiterProfileService profileService) {
        this.profileService = profileService;
    }

    private RecruiterProfileResponseDTO convertToDTO(
            RecruiterProfile profile) {

        return new RecruiterProfileResponseDTO(
            profile.getId(),
            profile.getPhoneNumber(),
            profile.getDesignation(),
            profile.getDepartment(),
            profile.getUser().getId()
        );
    }

    @PostMapping
    public RecruiterProfileResponseDTO createProfile(
            @RequestBody RecruiterProfile profile) {

        RecruiterProfile savedProfile =
                profileService.saveProfile(profile);

        return convertToDTO(savedProfile);
    }

    @GetMapping
    public List<RecruiterProfileResponseDTO> getAllProfiles() {

        return profileService.getAllProfiles()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @GetMapping("/user/{userId}")
    public RecruiterProfileResponseDTO getProfileByUserId(
            @PathVariable Long userId) {

        RecruiterProfile profile = profileService
                .getProfileByUserId(userId)
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Profile not found!"
                ));

        return convertToDTO(profile);
    }
}