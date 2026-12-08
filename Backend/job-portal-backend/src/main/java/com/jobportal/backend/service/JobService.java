
package com.jobportal.backend.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.jobportal.backend.entity.Company;
import com.jobportal.backend.entity.Job;
import com.jobportal.backend.entity.JobCategory;
import com.jobportal.backend.repository.CompanyRepository;
import com.jobportal.backend.repository.JobCategoryRepository;
import com.jobportal.backend.repository.JobRepository;

@Service
public class JobService {

    private final JobRepository jobRepository;
    private final CompanyRepository companyRepository;
    private final JobCategoryRepository categoryRepository;

    public JobService(
            JobRepository jobRepository,
            CompanyRepository companyRepository,
            JobCategoryRepository categoryRepository) {

        this.jobRepository = jobRepository;
        this.companyRepository = companyRepository;
        this.categoryRepository = categoryRepository;
    }

    public Job saveJob(Job job) {

        Long companyId = job.getCompany().getId();
        Long categoryId = job.getCategory().getId();

        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Company not found!"));

        JobCategory category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Job category not found!"));

        job.setCompany(company);
        job.setCategory(category);

        if (job.getJobStatus() == null || job.getJobStatus().isBlank()) {
            job.setJobStatus("PENDING");
        }

        if (job.getCreatedAt() == null) {
            job.setCreatedAt(LocalDateTime.now());
        }

        return jobRepository.save(job);
    }

    public List<Job> getAllJobs() {
        return jobRepository.findAll();
    }

    public Job getJobById(Long id) {
        return jobRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Job not found!"));
    }

    public List<Job> getJobsByCompanyId(Long companyId) {
        return jobRepository.findByCompanyId(companyId);
    }

    public List<Job> getJobsByCategoryId(Long categoryId) {
        return jobRepository.findByCategoryId(categoryId);
    }

    public List<Job> getJobsByStatus(String jobStatus) {
        return jobRepository.findByJobStatus(jobStatus);
    }

    public Job approveJob(Long id) {
        Job job = getJobById(id);
        job.setJobStatus("APPROVED");
        return jobRepository.save(job);
    }

    public Job rejectJob(Long id) {
        Job job = getJobById(id);
        job.setJobStatus("REJECTED");
        return jobRepository.save(job);
    }

 // Update Job
    public Job updateJob(Long id, Job updatedJob) {

        Job existingJob = getJobById(id);

        Long categoryId = updatedJob.getCategory().getId();

        JobCategory category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Job category not found!"
                ));

        existingJob.setJobTitle(updatedJob.getJobTitle());
        existingJob.setJobDescription(updatedJob.getJobDescription());
        existingJob.setRequiredSkills(updatedJob.getRequiredSkills());
        existingJob.setExperienceRequired(updatedJob.getExperienceRequired());
        existingJob.setMinimumSalary(updatedJob.getMinimumSalary());
        existingJob.setMaximumSalary(updatedJob.getMaximumSalary());
        existingJob.setLocation(updatedJob.getLocation());
        existingJob.setEmploymentType(updatedJob.getEmploymentType());
        existingJob.setVacancies(updatedJob.getVacancies());
        existingJob.setApplicationDeadline(updatedJob.getApplicationDeadline());
        existingJob.setCategory(category);

        return jobRepository.save(existingJob);
    }

    // Delete Job
    public void deleteJob(Long id) {

        Job job = getJobById(id);

        jobRepository.delete(job);
    }
    
    // Search jobs by title
    public List<Job> searchJobsByTitle(String jobTitle) {
        return jobRepository.findByJobTitleContainingIgnoreCase(jobTitle);
    }

    // Search jobs by location
    public List<Job> searchJobsByLocation(String location) {
        return jobRepository.findByLocationContainingIgnoreCase(location);
    }
    
    // Search jobs by employment type
    public List<Job> searchJobsByEmploymentType(String employmentType) {
        return jobRepository.findByEmploymentTypeIgnoreCase(employmentType);
    }

    // Search jobs by minimum salary
    public List<Job> searchJobsByMinimumSalary(Double salary) {
        return jobRepository.findByMinimumSalaryGreaterThanEqual(salary);
    }

    // Search jobs by maximum salary
    public List<Job> searchJobsByMaximumSalary(Double salary) {
        return jobRepository.findByMaximumSalaryLessThanEqual(salary);
    }
    
 // Combined job search with multiple filters
    public List<Job> searchJobsWithFilters(
            String jobTitle,
            String location,
            String employmentType,
            Double minSalary,
            Double maxSalary) {

        return jobRepository.searchJobsWithFilters(
                jobTitle,
                location,
                employmentType,
                minSalary,
                maxSalary
        );
    }
}
