
package com.jobportal.backend.service;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.jobportal.backend.entity.Company;
import com.jobportal.backend.entity.RecruiterProfile;
import com.jobportal.backend.repository.CompanyRepository;
import com.jobportal.backend.repository.RecruiterProfileRepository;

@Service
public class CompanyService {

    private final CompanyRepository companyRepository;
    private final RecruiterProfileRepository recruiterRepository;

    public CompanyService(
            CompanyRepository companyRepository,
            RecruiterProfileRepository recruiterRepository) {

        this.companyRepository = companyRepository;
        this.recruiterRepository = recruiterRepository;
    }

    public Company saveCompany(Company company) {

        Long recruiterId = company.getRecruiter().getId();

        RecruiterProfile recruiter = recruiterRepository
                .findById(recruiterId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Recruiter profile not found!"));

        if (companyRepository.findByRecruiterId(recruiterId).isPresent()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Company already exists for this recruiter!");
        }

        company.setRecruiter(recruiter);

        return companyRepository.save(company);
    }

    public List<Company> getAllCompanies() {
        return companyRepository.findAll();
    }

    public Company getCompanyById(Long id) {

        return companyRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Company not found!"));
    }

    public Optional<Company> getCompanyByRecruiterId(Long recruiterId) {
        return companyRepository.findByRecruiterId(recruiterId);
    }

    // Update Company Profile
    public Company updateCompany(Long id, Company updatedCompany) {

        Company existingCompany = getCompanyById(id);

        existingCompany.setCompanyName(updatedCompany.getCompanyName());
        existingCompany.setDescription(updatedCompany.getDescription());
        existingCompany.setLocation(updatedCompany.getLocation());
        existingCompany.setWebsite(updatedCompany.getWebsite());
        existingCompany.setLogo(updatedCompany.getLogo());

        return companyRepository.save(existingCompany);
    }
}
