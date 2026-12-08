package com.jobportal.backend.dto;

public class JobCategoryResponseDTO {

    private Long id;
    private String categoryName;
    private String description;
    private boolean active;

    public JobCategoryResponseDTO(
            Long id,
            String categoryName,
            String description,
            boolean active) {

        this.id = id;
        this.categoryName = categoryName;
        this.description = description;
        this.active = active;
    }

    public Long getId() {
        return id;
    }

    public String getCategoryName() {
        return categoryName;
    }

    public String getDescription() {
        return description;
    }

    public boolean isActive() {
        return active;
    }
}
