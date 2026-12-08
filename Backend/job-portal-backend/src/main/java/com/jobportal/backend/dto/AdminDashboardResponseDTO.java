package com.jobportal.backend.dto;

public class AdminDashboardResponseDTO {

    private long totalUsers;
    private long totalJobSeekers;
    private long totalRecruiters;
    private long totalCompanies;
    private long totalJobs;
    private long pendingJobs;
    private long approvedJobs;
    private long totalApplications;
    private long totalInterviews;

    public AdminDashboardResponseDTO(
            long totalUsers,
            long totalJobSeekers,
            long totalRecruiters,
            long totalCompanies,
            long totalJobs,
            long pendingJobs,
            long approvedJobs,
            long totalApplications,
            long totalInterviews) {

        this.totalUsers = totalUsers;
        this.totalJobSeekers = totalJobSeekers;
        this.totalRecruiters = totalRecruiters;
        this.totalCompanies = totalCompanies;
        this.totalJobs = totalJobs;
        this.pendingJobs = pendingJobs;
        this.approvedJobs = approvedJobs;
        this.totalApplications = totalApplications;
        this.totalInterviews = totalInterviews;
    }

    public long getTotalUsers() {
        return totalUsers;
    }

    public long getTotalJobSeekers() {
        return totalJobSeekers;
    }

    public long getTotalRecruiters() {
        return totalRecruiters;
    }

    public long getTotalCompanies() {
        return totalCompanies;
    }

    public long getTotalJobs() {
        return totalJobs;
    }

    public long getPendingJobs() {
        return pendingJobs;
    }

    public long getApprovedJobs() {
        return approvedJobs;
    }

    public long getTotalApplications() {
        return totalApplications;
    }

    public long getTotalInterviews() {
        return totalInterviews;
    }
}
