
package com.jobportal.backend.controller;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.web.bind.annotation.*;

import com.jobportal.backend.dto.JobResponseDTO;
import com.jobportal.backend.entity.Job;
import com.jobportal.backend.service.JobService;

@RestController
@RequestMapping("/api/jobs")
public class JobController {

    private final JobService jobService;

    public JobController(JobService jobService) {
        this.jobService = jobService;
    }

    private JobResponseDTO convertToDTO(Job job) {

        return new JobResponseDTO(
                job.getId(),
                job.getJobTitle(),
                job.getJobDescription(),
                job.getRequiredSkills(),
                job.getExperienceRequired(),
                job.getMinimumSalary(),
                job.getMaximumSalary(),
                job.getLocation(),
                job.getEmploymentType(),
                job.getVacancies(),
                job.getApplicationDeadline(),
                job.getJobStatus(),
                job.getCreatedAt(),
                job.getCompany().getId(),
                job.getCompany().getCompanyName(),
                job.getCategory().getId(),
                job.getCategory().getCategoryName()
        );
    }

    @PostMapping
    public JobResponseDTO createJob(@RequestBody Job job) {
        Job savedJob = jobService.saveJob(job);
        return convertToDTO(savedJob);
    }

    @GetMapping
    public List<JobResponseDTO> getAllJobs() {
        return jobService.getAllJobs()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @GetMapping("/{id}")
    public JobResponseDTO getJobById(@PathVariable Long id) {
        Job job = jobService.getJobById(id);
        return convertToDTO(job);
    }

    @GetMapping("/company/{companyId}")
    public List<JobResponseDTO> getJobsByCompanyId(
            @PathVariable Long companyId) {
        return jobService.getJobsByCompanyId(companyId)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @GetMapping("/category/{categoryId}")
    public List<JobResponseDTO> getJobsByCategoryId(
            @PathVariable Long categoryId) {
        return jobService.getJobsByCategoryId(categoryId)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @GetMapping("/status/{jobStatus}")
    public List<JobResponseDTO> getJobsByStatus(
            @PathVariable String jobStatus) {
        return jobService.getJobsByStatus(jobStatus)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @PutMapping("/{id}/approve")
    public JobResponseDTO approveJob(@PathVariable Long id) {
        Job job = jobService.approveJob(id);
        return convertToDTO(job);
    }

    @PutMapping("/{id}/reject")
    public JobResponseDTO rejectJob(@PathVariable Long id) {
        Job job = jobService.rejectJob(id);
        return convertToDTO(job);
    }

 // Update Job
    @PutMapping("/{id}")
    public JobResponseDTO updateJob(
            @PathVariable Long id,
            @RequestBody Job job) {

        Job updatedJob = jobService.updateJob(id, job);
        return convertToDTO(updatedJob);
    }

    // Delete Job
    @DeleteMapping("/{id}")
    @ResponseStatus(org.springframework.http.HttpStatus.NO_CONTENT)
    public void deleteJob(@PathVariable Long id) {
        jobService.deleteJob(id);
    }
    
    // Search jobs by title
    @GetMapping("/search/title")
    public List<JobResponseDTO> searchJobsByTitle(
            @RequestParam String jobTitle) {
        return jobService.searchJobsByTitle(jobTitle)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    // Search jobs by location
    @GetMapping("/search/location")
    public List<JobResponseDTO> searchJobsByLocation(
            @RequestParam String location) {
        return jobService.searchJobsByLocation(location)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    // Search jobs by employment type
    @GetMapping("/search/employment-type")
    public List<JobResponseDTO> searchJobsByEmploymentType(
            @RequestParam String employmentType) {

        return jobService.searchJobsByEmploymentType(employmentType)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    // Search jobs by minimum salary
    @GetMapping("/search/minimum-salary")
    public List<JobResponseDTO> searchJobsByMinimumSalary(
            @RequestParam Double salary) {

        return jobService.searchJobsByMinimumSalary(salary)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    // Search jobs by maximum salary
    @GetMapping("/search/maximum-salary")
    public List<JobResponseDTO> searchJobsByMaximumSalary(
            @RequestParam Double salary) {

        return jobService.searchJobsByMaximumSalary(salary)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
 // Combined job search with multiple filters
    @GetMapping("/search/filter")
    public List<JobResponseDTO> searchJobsWithFilters(
            @RequestParam(required = false) String jobTitle,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) String employmentType,
            @RequestParam(required = false) Double minSalary,
            @RequestParam(required = false) Double maxSalary) {

        return jobService.searchJobsWithFilters(
                jobTitle,
                location,
                employmentType,
                minSalary,
                maxSalary
        )
        .stream()
        .map(this::convertToDTO)
        .collect(Collectors.toList());
    }
}
