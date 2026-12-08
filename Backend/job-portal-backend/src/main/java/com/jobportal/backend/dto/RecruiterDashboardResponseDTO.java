package com.jobportal.backend.dto;

public class RecruiterDashboardResponseDTO {

    private long totalCompanyJobs;
    private long pendingJobs;
    private long approvedJobs;
    private long rejectedJobs;
    private long totalApplications;
    private long shortlistedCandidates;
    private long upcomingInterviews;

    public RecruiterDashboardResponseDTO(
            long totalCompanyJobs,
            long pendingJobs,
            long approvedJobs,
            long rejectedJobs,
            long totalApplications,
            long shortlistedCandidates,
            long upcomingInterviews) {

        this.totalCompanyJobs = totalCompanyJobs;
        this.pendingJobs = pendingJobs;
        this.approvedJobs = approvedJobs;
        this.rejectedJobs = rejectedJobs;
        this.totalApplications = totalApplications;
        this.shortlistedCandidates = shortlistedCandidates;
        this.upcomingInterviews = upcomingInterviews;
    }

    public long getTotalCompanyJobs() {
        return totalCompanyJobs;
    }

    public long getPendingJobs() {
        return pendingJobs;
    }

    public long getApprovedJobs() {
        return approvedJobs;
    }

    public long getRejectedJobs() {
        return rejectedJobs;
    }

    public long getTotalApplications() {
        return totalApplications;
    }

    public long getShortlistedCandidates() {
        return shortlistedCandidates;
    }

    public long getUpcomingInterviews() {
        return upcomingInterviews;
    }
}