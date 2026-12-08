package com.jobportal.backend.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class JobResponseDTO {

    private Long id;
    private String jobTitle;
    private String jobDescription;
    private String requiredSkills;
    private String experienceRequired;
    private Double minimumSalary;
    private Double maximumSalary;
    private String location;
    private String employmentType;
    private Integer vacancies;
    private LocalDate applicationDeadline;
    private String jobStatus;
    private LocalDateTime createdAt;
    private Long companyId;
    private String companyName;
    private Long categoryId;
    private String categoryName;

    public JobResponseDTO(
            Long id,
            String jobTitle,
            String jobDescription,
            String requiredSkills,
            String experienceRequired,
            Double minimumSalary,
            Double maximumSalary,
            String location,
            String employmentType,
            Integer vacancies,
            LocalDate applicationDeadline,
            String jobStatus,
            LocalDateTime createdAt,
            Long companyId,
            String companyName,
            Long categoryId,
            String categoryName) {

        this.id = id;
        this.jobTitle = jobTitle;
        this.jobDescription = jobDescription;
        this.requiredSkills = requiredSkills;
        this.experienceRequired = experienceRequired;
        this.minimumSalary = minimumSalary;
        this.maximumSalary = maximumSalary;
        this.location = location;
        this.employmentType = employmentType;
        this.vacancies = vacancies;
        this.applicationDeadline = applicationDeadline;
        this.jobStatus = jobStatus;
        this.createdAt = createdAt;
        this.companyId = companyId;
        this.companyName = companyName;
        this.categoryId = categoryId;
        this.categoryName = categoryName;
    }

    public Long getId() {
        return id;
    }

    public String getJobTitle() {
        return jobTitle;
    }

    public String getJobDescription() {
        return jobDescription;
    }

    public String getRequiredSkills() {
        return requiredSkills;
    }

    public String getExperienceRequired() {
        return experienceRequired;
    }

    public Double getMinimumSalary() {
        return minimumSalary;
    }

    public Double getMaximumSalary() {
        return maximumSalary;
    }

    public String getLocation() {
        return location;
    }

    public String getEmploymentType() {
        return employmentType;
    }

    public Integer getVacancies() {
        return vacancies;
    }

    public LocalDate getApplicationDeadline() {
        return applicationDeadline;
    }

    public String getJobStatus() {
        return jobStatus;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public Long getCompanyId() {
        return companyId;
    }

    public String getCompanyName() {
        return companyName;
    }

    public Long getCategoryId() {
        return categoryId;
    }

    public String getCategoryName() {
        return categoryName;
    }
}
