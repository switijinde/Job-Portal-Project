package com.jobportal.backend.repository;

import java.util.List;
import java.time.LocalDateTime;

import org.springframework.data.jpa.repository.JpaRepository;

import com.jobportal.backend.entity.Interview;

public interface InterviewRepository
        extends JpaRepository<Interview, Long> {

    List<Interview> findByApplicationId(Long applicationId);
    

List<Interview> findByApplicationJobSeekerId(Long jobSeekerId);

    
 // Find upcoming interviews by job seeker profile ID
    List<Interview> findByApplicationJobSeekerIdAndInterviewDateAfter(
            Long jobSeekerId,
            LocalDateTime currentDateTime
    );
    

List<Interview> findByApplicationJobSeekerIdAndApplicationJobSeekerUserEmail(
        Long jobSeekerId,
        String email
);

    
 // Find upcoming interviews by company ID
    List<Interview> findByApplicationJobCompanyIdAndInterviewDateAfter(
            Long companyId,
            LocalDateTime currentDateTime
    );
}