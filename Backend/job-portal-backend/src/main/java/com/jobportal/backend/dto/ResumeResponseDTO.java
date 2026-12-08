package com.jobportal.backend.dto;

import java.time.LocalDateTime;

public class ResumeResponseDTO {

    private Long id;
    private String fileName;
    private String filePath;
    private LocalDateTime uploadedAt;
    private Long jobSeekerId;

    public ResumeResponseDTO(
            Long id,
            String fileName,
            String filePath,
            LocalDateTime uploadedAt,
            Long jobSeekerId) {

        this.id = id;
        this.fileName = fileName;
        this.filePath = filePath;
        this.uploadedAt = uploadedAt;
        this.jobSeekerId = jobSeekerId;
    }

    public Long getId() {
        return id;
    }

    public String getFileName() {
        return fileName;
    }

    public String getFilePath() {
        return filePath;
    }

    public LocalDateTime getUploadedAt() {
        return uploadedAt;
    }

    public Long getJobSeekerId() {
        return jobSeekerId;
    }
}
