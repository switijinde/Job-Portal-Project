package com.jobportal.backend.controller;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import com.jobportal.backend.dto.JobCategoryResponseDTO;
import com.jobportal.backend.entity.JobCategory;
import com.jobportal.backend.service.JobCategoryService;

@RestController
@RequestMapping("/api/job-categories")
public class JobCategoryController {

    private final JobCategoryService categoryService;

    public JobCategoryController(JobCategoryService categoryService) {
        this.categoryService = categoryService;
    }

    private JobCategoryResponseDTO convertToDTO(JobCategory category) {

        return new JobCategoryResponseDTO(
                category.getId(),
                category.getCategoryName(),
                category.getDescription(),
                category.isActive()
        );
    }

    @PostMapping
    public JobCategoryResponseDTO createCategory(
            @RequestBody JobCategory category) {

        JobCategory savedCategory =
                categoryService.saveCategory(category);

        return convertToDTO(savedCategory);
    }

    @GetMapping
    public List<JobCategoryResponseDTO> getAllCategories() {

        return categoryService.getAllCategories()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @GetMapping("/{id}")
    public JobCategoryResponseDTO getCategoryById(
            @PathVariable Long id) {

        JobCategory category = categoryService.getCategoryById(id);

        return convertToDTO(category);
    }
}