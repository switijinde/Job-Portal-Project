
package com.jobportal.backend.dto;

public class JobSeekerDashboardResponseDTO {

    private long totalApplications;
    private long appliedApplications;
    private long shortlistedApplications;
    private long rejectedApplications;
    private long selectedApplications;
    private long hiredApplications;
    private long upcomingInterviews;

    public JobSeekerDashboardResponseDTO(
            long totalApplications,
            long appliedApplications,
            long shortlistedApplications,
            long rejectedApplications,
            long selectedApplications,
            long hiredApplications,
            long upcomingInterviews) {

        this.totalApplications = totalApplications;
        this.appliedApplications = appliedApplications;
        this.shortlistedApplications = shortlistedApplications;
        this.rejectedApplications = rejectedApplications;
        this.selectedApplications = selectedApplications;
        this.hiredApplications = hiredApplications;
        this.upcomingInterviews = upcomingInterviews;
    }

    public long getTotalApplications() {
        return totalApplications;
    }

    public long getAppliedApplications() {
        return appliedApplications;
    }

    public long getShortlistedApplications() {
        return shortlistedApplications;
    }

    public long getRejectedApplications() {
        return rejectedApplications;
    }

    public long getSelectedApplications() {
        return selectedApplications;
    }

    public long getHiredApplications() {
        return hiredApplications;
    }

    public long getUpcomingInterviews() {
        return upcomingInterviews;
    }
}
