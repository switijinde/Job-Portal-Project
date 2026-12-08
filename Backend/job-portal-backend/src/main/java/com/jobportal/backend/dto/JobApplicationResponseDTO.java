
package com.jobportal.backend.dto;

import java.time.LocalDateTime;

public class JobApplicationResponseDTO {

    private Long id;
    private LocalDateTime appliedAt;
    private String applicationStatus;
    private String coverLetter;
    private Long jobId;
    private String jobTitle;
    private Long jobSeekerId;
    private String jobSeekerName;
    private boolean resumeAvailable;

    public JobApplicationResponseDTO(
            Long id,
            LocalDateTime appliedAt,
            String applicationStatus,
            String coverLetter,
            Long jobId,
            String jobTitle,
            Long jobSeekerId,
            String jobSeekerName,
            boolean resumeAvailable) {

        this.id = id;
        this.appliedAt = appliedAt;
        this.applicationStatus = applicationStatus;
        this.coverLetter = coverLetter;
        this.jobId = jobId;
        this.jobTitle = jobTitle;
        this.jobSeekerId = jobSeekerId;
        this.jobSeekerName = jobSeekerName;
        this.resumeAvailable = resumeAvailable;
    }

    public Long getId() {
        return id;
    }

    public LocalDateTime getAppliedAt() {
        return appliedAt;
    }

    public String getApplicationStatus() {
        return applicationStatus;
    }

    public String getCoverLetter() {
        return coverLetter;
    }

    public Long getJobId() {
        return jobId;
    }

    public String getJobTitle() {
        return jobTitle;
    }

    public Long getJobSeekerId() {
        return jobSeekerId;
    }

    public String getJobSeekerName() {
        return jobSeekerName;
    }

    public boolean isResumeAvailable() {
        return resumeAvailable;
    }
}
