
package com.jobportal.backend.controller;

import java.io.IOException;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.jobportal.backend.dto.JobSeekerProfileResponseDTO;
import com.jobportal.backend.entity.JobSeekerProfile;
import com.jobportal.backend.entity.User;
import com.jobportal.backend.service.JobApplicationService;
import com.jobportal.backend.service.JobSeekerProfileService;

@RestController
@RequestMapping("/api/job-seeker-profiles")
public class JobSeekerProfileController {

    private final JobSeekerProfileService profileService;
    private final JobApplicationService applicationService;

    public JobSeekerProfileController(
            JobSeekerProfileService profileService,
            JobApplicationService applicationService) {

        this.profileService = profileService;
        this.applicationService = applicationService;
    }

    private boolean isAdmin(Authentication authentication) {
        return authentication.getAuthorities().stream()
                .anyMatch(authority ->
                        authority.getAuthority().equals("ROLE_ADMIN"));
    }

    private JobSeekerProfileResponseDTO convertToDTO(
            JobSeekerProfile profile) {

        return new JobSeekerProfileResponseDTO(
                profile.getId(),
                profile.getPhoneNumber(),
                profile.getDateOfBirth(),
                profile.getGender(),
                profile.getAddress(),
                profile.getEducation(),
                profile.getSkills(),
                profile.getExperience(),
                profile.getUser().getId()
        );
    }

    // CREATE JOB SEEKER PROFILE
    @PostMapping
    public JobSeekerProfileResponseDTO createProfile(
            @RequestBody JobSeekerProfile profile,
            @RequestParam Long userId,
            Authentication authentication) {

        if (!isAdmin(authentication)) {
            profileService.verifyUserOwnership(
                    userId,
                    authentication.getName()
            );
        }

        User user = new User();
        user.setId(userId);
        profile.setUser(user);

        JobSeekerProfile savedProfile =
                profileService.saveProfile(profile);

        return convertToDTO(savedProfile);
    }

    // GET ALL PROFILES - ADMIN
    @GetMapping
    public List<JobSeekerProfileResponseDTO> getAllProfiles() {

        return profileService.getAllProfiles()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    // GET PROFILE BY USER ID
    @GetMapping("/user/{userId}")
    public JobSeekerProfileResponseDTO getProfileByUserId(
            @PathVariable Long userId,
            Authentication authentication) {

        if (!isAdmin(authentication)) {
            profileService.verifyUserOwnership(
                    userId,
                    authentication.getName()
            );
        }

        JobSeekerProfile profile = profileService
                .getProfileByUserId(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Profile not found!"
                ));

        return convertToDTO(profile);
    }

    // GET CANDIDATE PROFILE - RECRUITER / ADMIN
    @GetMapping("/profile/{profileId}")
    public JobSeekerProfileResponseDTO getProfileById(
            @PathVariable Long profileId,
            Authentication authentication) {

        if (!isAdmin(authentication)) {
            applicationService.verifyRecruiterCanAccessProfile(
                    profileId,
                    authentication.getName()
            );
        }

        JobSeekerProfile profile = profileService
                .getProfileById(profileId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Candidate profile not found!"
                ));

        return convertToDTO(profile);
    }

    // UPDATE OWN PROFILE
    @PutMapping("/user/{userId}")
    public JobSeekerProfileResponseDTO updateProfile(
            @PathVariable Long userId,
            @RequestBody JobSeekerProfile updatedProfile,
            Authentication authentication) {

        if (!isAdmin(authentication)) {
            profileService.verifyUserOwnership(
                    userId,
                    authentication.getName()
            );
        }

        JobSeekerProfile profile =
                profileService.updateProfile(userId, updatedProfile);

        return convertToDTO(profile);
    }

    // UPLOAD RESUME - JOB SEEKER / ADMIN
    @PostMapping(
            value = "/profile/{profileId}/resume",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<String> uploadResume(
            @PathVariable Long profileId,
            @RequestParam("file") MultipartFile file,
            Authentication authentication) throws IOException {

        JobSeekerProfile existingProfile = profileService
                .getProfileById(profileId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Candidate profile not found!"
                ));

        if (!isAdmin(authentication)) {
            profileService.verifyUserOwnership(
                    existingProfile.getUser().getId(),
                    authentication.getName()
            );
        }

        if (file.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please select a resume file!"
            );
        }

        if (file.getOriginalFilename() == null
                || !file.getOriginalFilename().toLowerCase().endsWith(".pdf")
                || !"application/pdf".equalsIgnoreCase(file.getContentType())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only PDF files are allowed!"
            );
        }

        if (file.getSize() > 5 * 1024 * 1024) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "File size must not exceed 5 MB!"
            );
        }

        byte[] data = file.getBytes();

        if (data.length < 5
                || !new String(
                        data,
                        0,
                        5,
                        java.nio.charset.StandardCharsets.US_ASCII
                ).equals("%PDF-")) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid PDF file!"
            );
        }

        profileService.uploadResume(
                profileId,
                data,
                file.getOriginalFilename()
        );

        return ResponseEntity.ok("Resume uploaded successfully!");
    }

    // DOWNLOAD RESUME - RECRUITER / ADMIN
    @GetMapping("/profile/{profileId}/resume")
    public ResponseEntity<byte[]> downloadResume(
            @PathVariable Long profileId,
            Authentication authentication) {

        if (!isAdmin(authentication)) {
            applicationService.verifyRecruiterCanAccessProfile(
                    profileId,
                    authentication.getName()
            );
        }

        JobSeekerProfile profile =
                profileService.getResume(profileId);

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" +
                                profile.getResumeFileName() + "\""
                )
                .body(profile.getResumeData());
    }
}
