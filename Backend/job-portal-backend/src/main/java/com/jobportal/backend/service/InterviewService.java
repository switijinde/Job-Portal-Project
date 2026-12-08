
package com.jobportal.backend.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import com.jobportal.backend.entity.Interview;
import com.jobportal.backend.entity.JobApplication;
import com.jobportal.backend.repository.InterviewRepository;
import com.jobportal.backend.repository.JobApplicationRepository;

@Service
@Transactional
public class InterviewService {

    private final InterviewRepository interviewRepository;
    private final JobApplicationRepository applicationRepository;

    public InterviewService(
            InterviewRepository interviewRepository,
            JobApplicationRepository applicationRepository) {

        this.interviewRepository = interviewRepository;
        this.applicationRepository = applicationRepository;
    }

    // Current logged-in user
    private Authentication getAuthentication() {
        return SecurityContextHolder.getContext().getAuthentication();
    }

    // Check Admin role
    private boolean isAdmin() {

        Authentication authentication = getAuthentication();

        return authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(role -> role.equals("ROLE_ADMIN"));
    }

    // Check Recruiter ownership of an application
    private void checkRecruiterOwnership(JobApplication application) {

        if (isAdmin()) {
            return;
        }

        Authentication authentication = getAuthentication();

        if (authentication == null
                || !authentication.isAuthenticated()) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Please login first!"
            );
        }

        if (application.getJob() == null
                || application.getJob().getCompany() == null
                || application.getJob().getCompany().getRecruiter() == null
                || application.getJob().getCompany()
                        .getRecruiter().getUser() == null) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Recruiter ownership information not found!"
            );
        }

        String recruiterEmail = application.getJob()
                .getCompany()
                .getRecruiter()
                .getUser()
                .getEmail();

        if (!authentication.getName().equalsIgnoreCase(recruiterEmail)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You cannot access another recruiter's application!"
            );
        }
    }

    // Schedule interview
    public Interview scheduleInterview(Interview interview) {

        if (interview.getApplication() == null
                || interview.getApplication().getId() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Application ID is required!"
            );
        }

        Long applicationId = interview.getApplication().getId();

        JobApplication application = applicationRepository
                .findById(applicationId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Job Application not found!"
                ));

        checkRecruiterOwnership(application);

        interview.setApplication(application);

        if (interview.getInterviewStatus() == null
                || interview.getInterviewStatus().isBlank()) {
            interview.setInterviewStatus("SCHEDULED");
        }

        return interviewRepository.save(interview);
    }

    // Get all interviews
    public List<Interview> getAllInterviews() {

        if (isAdmin()) {
            return interviewRepository.findAll();
        }

        String email = getAuthentication().getName();

        return interviewRepository.findAll().stream()
                .filter(interview ->
                        interview.getApplication()
                                .getJob()
                                .getCompany()
                                .getRecruiter()
                                .getUser()
                                .getEmail()
                                .equalsIgnoreCase(email))
                .collect(Collectors.toList());
    }

    // Get interview by ID
    public Interview getInterviewById(Long id) {

        Interview interview = interviewRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Interview not found!"
                ));

        checkRecruiterOwnership(interview.getApplication());

        return interview;
    }

    // Get interviews by application ID
    public List<Interview> getInterviewsByApplicationId(Long applicationId) {

        JobApplication application = applicationRepository
                .findById(applicationId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Job Application not found!"
                ));

        checkRecruiterOwnership(application);

        return interviewRepository.findByApplicationId(applicationId);
    }

    // Get interviews for Job Seeker
    public List<Interview> getInterviewsByJobSeekerId(Long jobSeekerId) {

        String email = getAuthentication().getName();

        return interviewRepository
                .findByApplicationJobSeekerIdAndApplicationJobSeekerUserEmail(
                        jobSeekerId,
                        email
                );
    }

    // Update interview status
    public Interview updateInterviewStatus(
            Long interviewId, String status) {

        Interview interview = getInterviewById(interviewId);

        if (status == null || status.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Interview status is required!"
            );
        }

        String updatedStatus = status.toUpperCase();

        if (!updatedStatus.equals("SCHEDULED")
                && !updatedStatus.equals("COMPLETED")
                && !updatedStatus.equals("CANCELLED")) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid interview status!"
            );
        }

        interview.setInterviewStatus(updatedStatus);

        return interviewRepository.save(interview);
    }

    // Update interview feedback
    public Interview updateInterviewFeedback(
            Long interviewId, String feedback) {

        Interview interview = getInterviewById(interviewId);

        if (feedback == null || feedback.trim().isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Feedback cannot be empty!"
            );
        }

        interview.setFeedback(feedback.trim());

        return interviewRepository.save(interview);
    }

    // Delete interview
    public void deleteInterview(Long interviewId) {

        Interview interview = getInterviewById(interviewId);

        interviewRepository.delete(interview);
    }
}
