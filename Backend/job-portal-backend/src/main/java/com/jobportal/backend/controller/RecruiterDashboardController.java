package com.jobportal.backend.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.jobportal.backend.dto.RecruiterDashboardResponseDTO;
import com.jobportal.backend.service.RecruiterDashboardService;

@RestController
@RequestMapping("/api/recruiter/dashboard")
public class RecruiterDashboardController {

    private final RecruiterDashboardService dashboardService;

    public RecruiterDashboardController(
            RecruiterDashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/{companyId}")
    public RecruiterDashboardResponseDTO getDashboard(
            @PathVariable Long companyId) {

        return dashboardService.getDashboardData(companyId);
    }
}
