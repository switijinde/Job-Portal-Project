package com.jobportal.backend.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.jobportal.backend.entity.JobCategory;
import com.jobportal.backend.repository.JobCategoryRepository;

@Service
public class JobCategoryService {

    private final JobCategoryRepository categoryRepository;

    public JobCategoryService(JobCategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    public JobCategory saveCategory(JobCategory category) {

        if (categoryRepository
                .findByCategoryName(category.getCategoryName())
                .isPresent()) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Category already exists!");
        }

        return categoryRepository.save(category);
    }

    public List<JobCategory> getAllCategories() {
        return categoryRepository.findAll();
    }

    public JobCategory getCategoryById(Long id) {

        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Category not found!"));
    }
}