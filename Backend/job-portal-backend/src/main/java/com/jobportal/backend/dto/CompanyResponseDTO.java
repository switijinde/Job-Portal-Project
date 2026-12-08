package com.jobportal.backend.dto;

public class CompanyResponseDTO {

    private Long id;
    private String companyName;
    private String description;
    private String location;
    private String website;
    private String logo;
    private Long recruiterId;

    public CompanyResponseDTO(
            Long id,
            String companyName,
            String description,
            String location,
            String website,
            String logo,
            Long recruiterId) {

        this.id = id;
        this.companyName = companyName;
        this.description = description;
        this.location = location;
        this.website = website;
        this.logo = logo;
        this.recruiterId = recruiterId;
    }

    public Long getId() {
        return id;
    }

    public String getCompanyName() {
        return companyName;
    }

    public String getDescription() {
        return description;
    }

    public String getLocation() {
        return location;
    }

    public String getWebsite() {
        return website;
    }

    public String getLogo() {
        return logo;
    }

    public Long getRecruiterId() {
        return recruiterId;
    }
}
