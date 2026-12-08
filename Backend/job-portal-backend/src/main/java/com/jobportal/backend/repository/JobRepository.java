
package com.jobportal.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.jobportal.backend.entity.Job;

public interface JobRepository extends JpaRepository<Job, Long> {

    List<Job> findByCompanyId(Long companyId);

    List<Job> findByCategoryId(Long categoryId);

    List<Job> findByJobStatus(String jobStatus);

    // Search jobs by title
    List<Job> findByJobTitleContainingIgnoreCase(String jobTitle);

    // Search jobs by location
    List<Job> findByLocationContainingIgnoreCase(String location);
    
 // Search jobs by employment type
    List<Job> findByEmploymentTypeIgnoreCase(String employmentType);

    // Search jobs by minimum salary
    List<Job> findByMinimumSalaryGreaterThanEqual(Double salary);

    // Search jobs by maximum salary
    List<Job> findByMaximumSalaryLessThanEqual(Double salary);
    
    @Query("SELECT j FROM Job j WHERE " +
    	       "(:jobTitle IS NULL OR LOWER(j.jobTitle) LIKE LOWER(CONCAT('%', :jobTitle, '%'))) AND " +
    	       "(:location IS NULL OR LOWER(j.location) LIKE LOWER(CONCAT('%', :location, '%'))) AND " +
    	       "(:employmentType IS NULL OR LOWER(j.employmentType) = LOWER(:employmentType)) AND " +
    	       "(:minSalary IS NULL OR j.minimumSalary >= :minSalary) AND " +
    	       "(:maxSalary IS NULL OR j.maximumSalary <= :maxSalary)")
    	List<Job> searchJobsWithFilters(
    	        @Param("jobTitle") String jobTitle,
    	        @Param("location") String location,
    	        @Param("employmentType") String employmentType,
    	        @Param("minSalary") Double minSalary,
    	        @Param("maxSalary") Double maxSalary
    	);
    
    
 // Count all jobs posted by a company
    long countByCompanyId(Long companyId);

    // Count company jobs by status
    long countByCompanyIdAndJobStatus(
            Long companyId,
            String jobStatus
    );
    long countByJobStatus(String jobStatus);
}
