package com.jobportal.backend.dto;

import java.time.LocalDateTime;

public class InterviewResponseDTO {

    private Long id;
    private LocalDateTime interviewDate;
    private String interviewMode;
    private String interviewLocation;
    private String interviewStatus;
    private String meetingLink;
    private String feedback;
    private Long applicationId;
    private String jobTitle;
    private String jobSeekerName;

    public InterviewResponseDTO(
            Long id,
            LocalDateTime interviewDate,
            String interviewMode,
            String interviewLocation,
            String interviewStatus,
            String meetingLink,
            String feedback,
            Long applicationId,
            String jobTitle,
            String jobSeekerName) {

        this.id = id;
        this.interviewDate = interviewDate;
        this.interviewMode = interviewMode;
        this.interviewLocation = interviewLocation;
        this.interviewStatus = interviewStatus;
        this.meetingLink = meetingLink;
        this.feedback = feedback;
        this.applicationId = applicationId;
        this.jobTitle = jobTitle;
        this.jobSeekerName = jobSeekerName;
    }

    public Long getId() {
        return id;
    }

    public LocalDateTime getInterviewDate() {
        return interviewDate;
    }

    public String getInterviewMode() {
        return interviewMode;
    }

    public String getInterviewLocation() {
        return interviewLocation;
    }

    public String getInterviewStatus() {
        return interviewStatus;
    }

    public String getMeetingLink() {
        return meetingLink;
    }

    public String getFeedback() {
        return feedback;
    }

    public Long getApplicationId() {
        return applicationId;
    }

    public String getJobTitle() {
        return jobTitle;
    }

    public String getJobSeekerName() {
        return jobSeekerName;
    }
}