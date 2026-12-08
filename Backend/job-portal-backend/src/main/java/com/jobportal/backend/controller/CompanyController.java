
package com.jobportal.backend.controller;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import com.jobportal.backend.dto.CompanyResponseDTO;
import com.jobportal.backend.entity.Company;
import com.jobportal.backend.service.CompanyService;

@RestController
@RequestMapping("/api/companies")
public class CompanyController {

    private final CompanyService companyService;

    public CompanyController(CompanyService companyService) {
        this.companyService = companyService;
    }

    private CompanyResponseDTO convertToDTO(Company company) {
        return new CompanyResponseDTO(
                company.getId(),
                company.getCompanyName(),
                company.getDescription(),
                company.getLocation(),
                company.getWebsite(),
                company.getLogo(),
                company.getRecruiter().getId()
        );
    }

    @PostMapping
    public CompanyResponseDTO createCompany(
            @RequestBody Company company) {

        Company savedCompany = companyService.saveCompany(company);
        return convertToDTO(savedCompany);
    }

    @GetMapping
    public List<CompanyResponseDTO> getAllCompanies() {
        return companyService.getAllCompanies()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @GetMapping("/{id}")
    public CompanyResponseDTO getCompanyById(
            @PathVariable Long id) {

        Company company = companyService.getCompanyById(id);
        return convertToDTO(company);
    }

    @GetMapping("/recruiter/{recruiterId}")
    public CompanyResponseDTO getCompanyByRecruiterId(
            @PathVariable Long recruiterId) {

        Company company = companyService
                .getCompanyByRecruiterId(recruiterId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Company not found!"
                ));

        return convertToDTO(company);
    }
    

 // Update Company Profile
 @PutMapping("/{id}")
 public CompanyResponseDTO updateCompany(
         @PathVariable Long id,
         @RequestBody Company company) {

     Company updatedCompany = companyService.updateCompany(id, company);

     return convertToDTO(updatedCompany);
 }

}
