package com.jobportal.backend.service;

import java.time.LocalDateTime;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.jobportal.backend.dto.RecruiterDashboardResponseDTO;
import com.jobportal.backend.repository.CompanyRepository;
import com.jobportal.backend.repository.InterviewRepository;
import com.jobportal.backend.repository.JobApplicationRepository;
import com.jobportal.backend.repository.JobRepository;

@Service
public class RecruiterDashboardService {

    private final JobRepository jobRepository;
    private final JobApplicationRepository jobApplicationRepository;
    private final InterviewRepository interviewRepository;
    private final CompanyRepository companyRepository;

    public RecruiterDashboardService(
            JobRepository jobRepository,
            JobApplicationRepository jobApplicationRepository,
            InterviewRepository interviewRepository,
            CompanyRepository companyRepository) {

        this.jobRepository = jobRepository;
        this.jobApplicationRepository = jobApplicationRepository;
        this.interviewRepository = interviewRepository;
        this.companyRepository = companyRepository;
    }

    public RecruiterDashboardResponseDTO getDashboardData(Long companyId) {

        companyRepository.findById(companyId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Company not found!"));

        long totalCompanyJobs =
                jobRepository.countByCompanyId(companyId);

        long pendingJobs =
                jobRepository.countByCompanyIdAndJobStatus(
                        companyId, "PENDING");

        long approvedJobs =
                jobRepository.countByCompanyIdAndJobStatus(
                        companyId, "APPROVED");

        long rejectedJobs =
                jobRepository.countByCompanyIdAndJobStatus(
                        companyId, "REJECTED");

        long totalApplications =
                jobApplicationRepository.countByJobCompanyId(companyId);

        long shortlistedCandidates =
                jobApplicationRepository
                        .countByJobCompanyIdAndApplicationStatus(
                                companyId, "SHORTLISTED");

        long upcomingInterviews =
                interviewRepository
                        .findByApplicationJobCompanyIdAndInterviewDateAfter(
                                companyId, LocalDateTime.now())
                        .stream()
                        .filter(interview ->
                                "SCHEDULED".equalsIgnoreCase(
                                        interview.getInterviewStatus()))
                        .count();

        return new RecruiterDashboardResponseDTO(
                totalCompanyJobs,
                pendingJobs,
                approvedJobs,
                rejectedJobs,
                totalApplications,
                shortlistedCandidates,
                upcomingInterviews
        );
    }
}