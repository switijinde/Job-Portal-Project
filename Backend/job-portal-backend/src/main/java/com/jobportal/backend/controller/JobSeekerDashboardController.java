package com.jobportal.backend.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.jobportal.backend.dto.JobSeekerDashboardResponseDTO;
import com.jobportal.backend.service.JobSeekerDashboardService;

@RestController
@RequestMapping("/api/job-seeker/dashboard")
public class JobSeekerDashboardController {

    private final JobSeekerDashboardService dashboardService;

    public JobSeekerDashboardController(
            JobSeekerDashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/{jobSeekerId}")
    public JobSeekerDashboardResponseDTO getDashboard(
            @PathVariable Long jobSeekerId) {

        return dashboardService.getDashboardData(jobSeekerId);
    }
}
