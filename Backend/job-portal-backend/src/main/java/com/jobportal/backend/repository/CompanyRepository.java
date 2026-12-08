package com.jobportal.backend.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.jobportal.backend.entity.Company;

public interface CompanyRepository
        extends JpaRepository<Company, Long> {

    Optional<Company> findByRecruiterId(Long recruiterId);
    
    long count();
}