package com.jobportal.backend.service;

import org.springframework.stereotype.Service;

import com.jobportal.backend.repository.UserRepository;
import com.jobportal.backend.dto.AdminDashboardResponseDTO;
import com.jobportal.backend.repository.CompanyRepository;
import com.jobportal.backend.repository.JobRepository;
import com.jobportal.backend.repository.JobApplicationRepository;
import com.jobportal.backend.repository.InterviewRepository;

@Service
public class AdminDashboardService {

    private final UserRepository userRepository;
    private final CompanyRepository companyRepository;
    private final JobRepository jobRepository;
    private final JobApplicationRepository jobApplicationRepository;
    private final InterviewRepository interviewRepository;

    public AdminDashboardService(
            UserRepository userRepository,
            CompanyRepository companyRepository,
            JobRepository jobRepository,
            JobApplicationRepository jobApplicationRepository,
            InterviewRepository interviewRepository) {

        this.userRepository = userRepository;
        this.companyRepository = companyRepository;
        this.jobRepository = jobRepository;
        this.jobApplicationRepository = jobApplicationRepository;
        this.interviewRepository = interviewRepository;
    }

    public AdminDashboardResponseDTO getDashboardData() {

        long totalUsers = userRepository.count();

        long totalJobSeekers =
                userRepository.countByRoleName("JOB_SEEKER");

        long totalRecruiters =
                userRepository.countByRoleName("RECRUITER");

        long totalCompanies = companyRepository.count();

        long totalJobs = jobRepository.count();

        long pendingJobs = jobRepository.countByJobStatus("PENDING");

        long approvedJobs = jobRepository.countByJobStatus("APPROVED");

        long totalApplications = jobApplicationRepository.count();

        long totalInterviews = interviewRepository.count();

        return new AdminDashboardResponseDTO(
                totalUsers,
                totalJobSeekers,
                totalRecruiters,
                totalCompanies,
                totalJobs,
                pendingJobs,
                approvedJobs,
                totalApplications,
                totalInterviews
        );
    }
}
