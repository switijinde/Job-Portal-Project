
package com.jobportal.backend.service;

import java.time.LocalDateTime;

import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import com.jobportal.backend.dto.JobSeekerDashboardResponseDTO;
import com.jobportal.backend.entity.JobSeekerProfile;
import com.jobportal.backend.repository.InterviewRepository;
import com.jobportal.backend.repository.JobApplicationRepository;
import com.jobportal.backend.repository.JobSeekerProfileRepository;

@Service
public class JobSeekerDashboardService {

    private final JobApplicationRepository jobApplicationRepository;
    private final InterviewRepository interviewRepository;
    private final JobSeekerProfileRepository jobSeekerProfileRepository;

    public JobSeekerDashboardService(
            JobApplicationRepository jobApplicationRepository,
            InterviewRepository interviewRepository,
            JobSeekerProfileRepository jobSeekerProfileRepository) {

        this.jobApplicationRepository = jobApplicationRepository;
        this.interviewRepository = interviewRepository;
        this.jobSeekerProfileRepository = jobSeekerProfileRepository;
    }

    public JobSeekerDashboardResponseDTO getDashboardData(Long userId) {

        JobSeekerProfile profile =
                jobSeekerProfileRepository.findByUserId(userId)
                        .orElseThrow(() -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Job Seeker Profile not found for this user!"));

        Long jobSeekerId = profile.getId();

        long totalApplications =
                jobApplicationRepository.countByJobSeekerId(jobSeekerId);

        long appliedApplications =
                jobApplicationRepository.countByJobSeekerIdAndApplicationStatus(
                        jobSeekerId, "APPLIED");

        long shortlistedApplications =
                jobApplicationRepository.countByJobSeekerIdAndApplicationStatus(
                        jobSeekerId, "SHORTLISTED");

        long rejectedApplications =
                jobApplicationRepository.countByJobSeekerIdAndApplicationStatus(
                        jobSeekerId, "REJECTED");

        long selectedApplications =
                jobApplicationRepository.countByJobSeekerIdAndApplicationStatus(
                        jobSeekerId, "SELECTED");

        long hiredApplications =
                jobApplicationRepository.countByJobSeekerIdAndApplicationStatus(
                        jobSeekerId, "HIRED");
        
        long upcomingInterviews =
                interviewRepository
                        .findByApplicationJobSeekerIdAndInterviewDateAfter(
                                jobSeekerId, LocalDateTime.now())
                        .stream()
                        .filter(interview ->
                                "SCHEDULED".equalsIgnoreCase(
                                        interview.getInterviewStatus()))
                        .count();

        return new JobSeekerDashboardResponseDTO(
                totalApplications,
                appliedApplications,
                shortlistedApplications,
                rejectedApplications,
                selectedApplications,
                hiredApplications,
                upcomingInterviews
        );
    }
}
