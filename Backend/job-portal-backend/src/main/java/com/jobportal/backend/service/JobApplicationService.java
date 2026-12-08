
package com.jobportal.backend.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.jobportal.backend.entity.Job;
import com.jobportal.backend.entity.JobApplication;
import com.jobportal.backend.entity.JobSeekerProfile;
import com.jobportal.backend.entity.User;
import com.jobportal.backend.repository.JobApplicationRepository;
import com.jobportal.backend.repository.JobRepository;
import com.jobportal.backend.repository.JobSeekerProfileRepository;
import com.jobportal.backend.repository.UserRepository;

import org.springframework.web.multipart.MultipartFile;
import org.springframework.transaction.annotation.Transactional;


@Service
public class JobApplicationService {

    private final JobApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final JobSeekerProfileRepository profileRepository;
    private final UserRepository userRepository;

    public JobApplicationService(
            JobApplicationRepository applicationRepository,
            JobRepository jobRepository,
            JobSeekerProfileRepository profileRepository,
            UserRepository userRepository) {

        this.applicationRepository = applicationRepository;
        this.jobRepository = jobRepository;
        this.profileRepository = profileRepository;
        this.userRepository = userRepository;
    }

    // Apply for Job with ownership verification
    public JobApplication applyForJob(
            JobApplication application, String email) {

        if (application == null ||
                application.getJob() == null ||
                application.getJob().getId() == null ||
                application.getJobSeeker() == null ||
                application.getJobSeeker().getId() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Job ID and Job Seeker Profile ID are required!"
            );
        }

        Long jobId = application.getJob().getId();
        Long seekerId = application.getJobSeeker().getId();

        // Verify logged-in Job Seeker owns this profile
        verifyJobSeekerOwnsProfile(seekerId, email);

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Job not found!"
                ));

        JobSeekerProfile seeker = profileRepository.findById(seekerId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Job Seeker profile not found!"
                ));

        if (!"APPROVED".equalsIgnoreCase(job.getJobStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "You can apply only for approved jobs!"
            );
        }

        if (applicationRepository
                .findByJobIdAndJobSeekerId(jobId, seekerId)
                .isPresent()) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "You have already applied for this job!"
            );
        }

        application.setJob(job);
        application.setJobSeeker(seeker);
        application.setAppliedAt(LocalDateTime.now());
        application.setApplicationStatus("APPLIED");

        return applicationRepository.save(application);
    }
    

    // Apply for Job with Resume Upload
    @Transactional
    public JobApplication applyForJobWithResume(
            JobApplication application,
            MultipartFile resume,
            String email,
            ResumeStorageService resumeStorageService) {

        // Validate and save application using existing logic
        JobApplication savedApplication =
                applyForJob(application, email);

        // Store uploaded resume
        String resumePath =
                resumeStorageService.storeResume(resume);

        // Save resume path in database
        savedApplication.setResumePath(resumePath);

        return applicationRepository.save(savedApplication);
    }


    public List<JobApplication> getAllApplications() {
        return applicationRepository.findAll();
    }

    public List<JobApplication> getApplicationsByJobId(Long jobId) {
        return applicationRepository.findByJobId(jobId);
    }

    public List<JobApplication> getApplicationsByJobSeekerId(Long seekerId) {
        return applicationRepository.findByJobSeekerId(seekerId);
    }
    

    // Get application by ID
    public JobApplication getApplicationById(Long id) {

        return applicationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Job Application not found!"
                ));
    }


    // Recruiter updates application status
    public JobApplication updateApplicationStatus(
            Long id, String status, String email) {

        JobApplication application = applicationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Job Application not found!"
                ));

        verifyRecruiterOwnsJob(application.getJob().getId(), email);

        String normalizedStatus = normalizeStatus(status);

        application.setApplicationStatus(normalizedStatus);

        return applicationRepository.save(application);
    }

    // Verify recruiter owns the job
    public void verifyRecruiterOwnsJob(Long jobId, String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found!"
                ));

        boolean isOwner = applicationRepository
                .existsByJobIdAndRecruiterUserId(jobId, user.getId());

        if (!isOwner) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not allowed to access this job's applications!"
            );
        }
    }

    // Admin updates application status
    public JobApplication updateApplicationStatusByAdmin(
            Long id, String status) {

        JobApplication application = applicationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Job Application not found!"
                ));

        String normalizedStatus = normalizeStatus(status);

        application.setApplicationStatus(normalizedStatus);

        return applicationRepository.save(application);
    }

    // Verify recruiter can access candidate profile
    public void verifyRecruiterCanAccessProfile(
            Long profileId, String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found!"
                ));

        boolean hasAccess = applicationRepository
                .existsByJobSeekerIdAndRecruiterUserId(
                        profileId, user.getId()
                );

        if (!hasAccess) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not allowed to access this candidate profile!"
            );
        }
    }

    // Verify Job Seeker owns the profile
    public void verifyJobSeekerOwnsProfile(
            Long profileId, String email) {

        JobSeekerProfile profile = profileRepository.findById(profileId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Job Seeker profile not found!"
                ));

        if (profile.getUser() == null ||
                profile.getUser().getEmail() == null ||
                !profile.getUser().getEmail().equalsIgnoreCase(email)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You cannot access another user's profile or applications!"
            );
        }
    }

    // Validate application status
    private String normalizeStatus(String status) {

        List<String> allowedStatuses = List.of(
                "APPLIED",
                "SHORTLISTED",
                "REJECTED",
                "SELECTED",
                "INTERVIEW",
                "HIRED"
        );

        if (status == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Application status is required!"
            );
        }

        String normalizedStatus = status.trim().toUpperCase(Locale.ROOT);

        if (!allowedStatuses.contains(normalizedStatus)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid application status!"
            );
        }

        return normalizedStatus;
    }
    
 // Upload Resume for Existing Application
    @Transactional
    public JobApplication uploadResumeForApplication(
            Long applicationId,
            MultipartFile resume,
            String email,
            ResumeStorageService resumeStorageService) {

        JobApplication application = getApplicationById(applicationId);

        // Verify that this application belongs to the logged-in job seeker
        verifyJobSeekerOwnsProfile(
                application.getJobSeeker().getId(),
                email
        );

        // Store resume file
        String resumePath = resumeStorageService.storeResume(resume);

        application.setResumePath(resumePath);

        return applicationRepository.save(application);
    }
    

 // Withdraw Job Application
 @Transactional
 public JobApplication withdrawApplication(
         Long applicationId,
         String email) {

     JobApplication application =
             getApplicationById(applicationId);

     // Verify application ownership
     verifyJobSeekerOwnsProfile(
             application.getJobSeeker().getId(),
             email
     );

     // Only APPLIED applications can be withdrawn
     if (!"APPLIED".equalsIgnoreCase(
             application.getApplicationStatus())) {

         throw new ResponseStatusException(
                 HttpStatus.CONFLICT,
                 "Only APPLIED applications can be withdrawn!"
         );
     }

     application.setApplicationStatus("WITHDRAWN");

     return applicationRepository.save(application);
 }

    
}
