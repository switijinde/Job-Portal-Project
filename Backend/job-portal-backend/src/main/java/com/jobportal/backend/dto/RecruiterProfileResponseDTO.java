package com.jobportal.backend.dto;

public class RecruiterProfileResponseDTO {

    private Long id;
    private String phoneNumber;
    private String designation;
    private String department;
    private Long userId;

    public RecruiterProfileResponseDTO(
            Long id,
            String phoneNumber,
            String designation,
            String department,
            Long userId) {

        this.id = id;
        this.phoneNumber = phoneNumber;
        this.designation = designation;
        this.department = department;
        this.userId = userId;
    }

    public Long getId() {
        return id;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public String getDesignation() {
        return designation;
    }

    public String getDepartment() {
        return department;
    }

    public Long getUserId() {
        return userId;
    }
}
