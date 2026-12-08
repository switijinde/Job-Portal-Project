package com.jobportal.backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.jobportal.backend.entity.JobApplication;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface JobApplicationRepository
        extends JpaRepository<JobApplication, Long> {

    List<JobApplication> findByJobId(Long jobId);

    List<JobApplication> findByJobSeekerId(Long jobSeekerId);

    Optional<JobApplication> findByJobIdAndJobSeekerId(
            Long jobId, Long jobSeekerId);
    
 // Count applications by job seeker profile ID
    long countByJobSeekerId(Long jobSeekerId);

    // Count applications by job seeker profile ID and status
    @Query("""
    	    SELECT COUNT(ja)
    	    FROM JobApplication ja
    	    WHERE ja.jobSeeker.id = :jobSeekerId
    	    AND UPPER(TRIM(ja.applicationStatus)) = UPPER(TRIM(:status))
    	""")
    	long countByJobSeekerIdAndApplicationStatus(
    	        @Param("jobSeekerId") Long jobSeekerId,
    	        @Param("status") String applicationStatus
    	);
    
 // Count all applications received by a company's jobs
    long countByJobCompanyId(Long companyId);

    // Count applications by company ID and application status
    long countByJobCompanyIdAndApplicationStatus(
            Long companyId,
            String applicationStatus
    );
    
    @Query("""
    	    SELECT COUNT(ja) > 0
    	    FROM JobApplication ja
    	    WHERE ja.job.id = :jobId
    	    AND ja.job.company.recruiter.user.id = :userId
    	""")
    	boolean existsByJobIdAndRecruiterUserId(
    	        @Param("jobId") Long jobId,
    	        @Param("userId") Long userId
    	);
    
    @Query("""
    	    SELECT COUNT(ja) > 0
    	    FROM JobApplication ja
    	    WHERE ja.jobSeeker.id = :profileId
    	    AND ja.job.company.recruiter.user.id = :userId
    	""")
    	boolean existsByJobSeekerIdAndRecruiterUserId(
    	        @Param("profileId") Long profileId,
    	        @Param("userId") Long userId
    	);
}