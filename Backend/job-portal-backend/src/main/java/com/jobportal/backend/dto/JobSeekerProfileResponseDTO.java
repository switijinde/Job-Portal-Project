package com.jobportal.backend.dto;

public class JobSeekerProfileResponseDTO {

    private Long id;
    private String phoneNumber;
    private String dateOfBirth;
    private String gender;
    private String address;
    private String education;
    private String skills;
    private String experience;
    private Long userId;

    public JobSeekerProfileResponseDTO(
            Long id,
            String phoneNumber,
            String dateOfBirth,
            String gender,
            String address,
            String education,
            String skills,
            String experience,
            Long userId) {

        this.id = id;
        this.phoneNumber = phoneNumber;
        this.dateOfBirth = dateOfBirth;
        this.gender = gender;
        this.address = address;
        this.education = education;
        this.skills = skills;
        this.experience = experience;
        this.userId = userId;
    }

    public Long getId() {
        return id;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public String getDateOfBirth() {
        return dateOfBirth;
    }

    public String getGender() {
        return gender;
    }

    public String getAddress() {
        return address;
    }

    public String getEducation() {
        return education;
    }

    public String getSkills() {
        return skills;
    }

    public String getExperience() {
        return experience;
    }

    public Long getUserId() {
        return userId;
    }
}
