
package com.jobportal.backend.controller;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.jobportal.backend.dto.JobApplicationResponseDTO;
import com.jobportal.backend.entity.Job;
import com.jobportal.backend.entity.JobApplication;
import com.jobportal.backend.entity.JobSeekerProfile;
import com.jobportal.backend.service.JobApplicationService;
import com.jobportal.backend.service.ResumeStorageService;

@RestController
@RequestMapping("/api/job-applications")
public class JobApplicationController {

    private final JobApplicationService applicationService;
    private final ResumeStorageService resumeStorageService;

    public JobApplicationController(
            JobApplicationService applicationService,
            ResumeStorageService resumeStorageService) {

        this.applicationService = applicationService;
        this.resumeStorageService = resumeStorageService;
    }

    // Convert Entity to DTO
    private JobApplicationResponseDTO convertToDTO(
            JobApplication application) {

        return new JobApplicationResponseDTO(
                application.getId(),
                application.getAppliedAt(),
                application.getApplicationStatus(),
                application.getCoverLetter(),
                application.getJob().getId(),
                application.getJob().getJobTitle(),
                application.getJobSeeker().getId(),
                application.getJobSeeker().getUser().getFullName(),
                application.getResumePath() != null
        );
    }

    // Apply for Job with Resume Upload
    @PostMapping(consumes = "multipart/form-data")
    @ResponseStatus(HttpStatus.CREATED)
    public JobApplicationResponseDTO applyForJob(
            @RequestParam Long jobId,
            @RequestParam Long seekerId,
            @RequestParam(required = false) String coverLetter,
            @RequestPart("resume") MultipartFile resume,
            Authentication authentication) {

        JobApplication application = new JobApplication();

        Job job = new Job();
        job.setId(jobId);

        JobSeekerProfile seeker = new JobSeekerProfile();
        seeker.setId(seekerId);

        application.setJob(job);
        application.setJobSeeker(seeker);
        application.setCoverLetter(coverLetter);

        return convertToDTO(
                applicationService.applyForJobWithResume(
                        application,
                        resume,
                        authentication.getName(),
                        resumeStorageService
                )
        );
    }

    // Get All Applications
    @GetMapping
    public List<JobApplicationResponseDTO> getAllApplications() {

        return applicationService.getAllApplications()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    // Get Applications by Job ID
    @GetMapping("/job/{jobId}")
    public List<JobApplicationResponseDTO> getApplicationsByJobId(
            @PathVariable Long jobId,
            Authentication authentication) {

        if (!isAdmin(authentication)) {
            applicationService.verifyRecruiterOwnsJob(
                    jobId,
                    authentication.getName()
            );
        }

        return applicationService.getApplicationsByJobId(jobId)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    // Get Applications by Job Seeker ID
    @GetMapping("/job-seeker/{seekerId}")
    public List<JobApplicationResponseDTO> getApplicationsByJobSeekerId(
            @PathVariable Long seekerId,
            Authentication authentication) {

        if (!isAdmin(authentication)) {
            applicationService.verifyJobSeekerOwnsProfile(
                    seekerId,
                    authentication.getName()
            );
        }

        return applicationService
                .getApplicationsByJobSeekerId(seekerId)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    // Update Application Status
    @PutMapping("/{id}/status")
    public JobApplicationResponseDTO updateApplicationStatus(
            @PathVariable Long id,
            @RequestParam String status,
            Authentication authentication) {

        JobApplication application;

        if (isAdmin(authentication)) {
            application = applicationService.updateApplicationStatusByAdmin(
                    id, status
            );
        } else {
            application = applicationService.updateApplicationStatus(
                    id, status, authentication.getName()
            );
        }

        return convertToDTO(application);
    }

    // Download Application Resume
    @GetMapping("/{id}/resume")
    public ResponseEntity<Resource> downloadResume(
            @PathVariable Long id,
            Authentication authentication) {

        JobApplication application =
                applicationService.getApplicationById(id);

        boolean admin = isAdmin(authentication);

        boolean recruiter = authentication.getAuthorities().stream()
                .anyMatch(authority ->
                        authority.getAuthority().equals("ROLE_RECRUITER"));

        if (admin) {
            // Admin can access all resumes
        } else if (recruiter) {
            applicationService.verifyRecruiterOwnsJob(
                    application.getJob().getId(),
                    authentication.getName()
            );
        } else {
            applicationService.verifyJobSeekerOwnsProfile(
                    application.getJobSeeker().getId(),
                    authentication.getName()
            );
        }

        String resumePath = application.getResumePath();

        if (resumePath == null || resumePath.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Resume not found for this application!"
            );
        }

        try {
            Path uploadDirectory = Paths.get(
                    "uploads", "resumes"
            ).toAbsolutePath().normalize();

            Path filePath = Paths.get(resumePath)
                    .toAbsolutePath().normalize();

            if (!filePath.startsWith(uploadDirectory)
                    || !Files.isRegularFile(filePath)) {

                throw new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Resume file not found!"
                );
            }

            Resource resource = new FileSystemResource(filePath);

            return ResponseEntity.ok()
                    .contentType(MediaType.APPLICATION_PDF)
                    .header(
                            HttpHeaders.CONTENT_DISPOSITION,
                            "attachment; filename=\"resume.pdf\""
                    )
                    .body(resource);

        } catch (ResponseStatusException exception) {
            throw exception;
        } catch (Exception exception) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to download resume!"
            );
        }
    }

    // Upload Resume for Existing Application
    @PostMapping(
            value = "/{id}/resume",
            consumes = "multipart/form-data"
    )
    public JobApplicationResponseDTO uploadResume(
            @PathVariable Long id,
            @RequestPart("resume") MultipartFile resume,
            Authentication authentication) {

        JobApplication application =
                applicationService.uploadResumeForApplication(
                        id,
                        resume,
                        authentication.getName(),
                        resumeStorageService
                );

        return convertToDTO(application);
    }

    // Withdraw Job Application
    @PutMapping("/{id}/withdraw")
    public JobApplicationResponseDTO withdrawApplication(
            @PathVariable Long id,
            Authentication authentication) {

        JobApplication application =
                applicationService.withdrawApplication(
                        id,
                        authentication.getName()
                );

        return convertToDTO(application);
    }

    // Check Admin Role
    private boolean isAdmin(Authentication authentication) {

        return authentication.getAuthorities().stream()
                .anyMatch(authority ->
                        authority.getAuthority().equals("ROLE_ADMIN"));
    }
}
