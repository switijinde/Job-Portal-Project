package com.jobportal.backend.controller;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import com.jobportal.backend.dto.InterviewResponseDTO;
import com.jobportal.backend.entity.Interview;
import com.jobportal.backend.service.InterviewService;

@RestController
@RequestMapping("/api/interviews")
public class InterviewController {

    private final InterviewService interviewService;

    public InterviewController(InterviewService interviewService) {
        this.interviewService = interviewService;
    }

    private InterviewResponseDTO convertToDTO(Interview interview) {

        return new InterviewResponseDTO(
                interview.getId(),
                interview.getInterviewDate(),
                interview.getInterviewMode(),
                interview.getInterviewLocation(),
                interview.getInterviewStatus(),
                interview.getMeetingLink(),
                interview.getFeedback(),
                interview.getApplication().getId(),
                interview.getApplication().getJob().getJobTitle(),
                interview.getApplication().getJobSeeker()
                        .getUser().getFullName()
        );
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public InterviewResponseDTO scheduleInterview(
            @RequestBody Interview interview) {

        return convertToDTO(
                interviewService.scheduleInterview(interview));
    }

    @GetMapping
    public List<InterviewResponseDTO> getAllInterviews() {

        return interviewService.getAllInterviews()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @GetMapping("/{id}")
    public InterviewResponseDTO getInterviewById(
            @PathVariable Long id) {

        return convertToDTO(
                interviewService.getInterviewById(id));
    }

    @GetMapping("/application/{applicationId}")
    public List<InterviewResponseDTO> getInterviewsByApplicationId(
            @PathVariable Long applicationId) {

        return interviewService
                .getInterviewsByApplicationId(applicationId)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    

@GetMapping("/job-seeker/{jobSeekerId}")
public List<InterviewResponseDTO> getInterviewsByJobSeekerId(
        @PathVariable Long jobSeekerId) {

    return interviewService
            .getInterviewsByJobSeekerId(jobSeekerId)
            .stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
}

    
    @PutMapping("/{id}/status")
    public InterviewResponseDTO updateInterviewStatus(
            @PathVariable Long id,
            @RequestParam String status) {

        return convertToDTO(
                interviewService.updateInterviewStatus(id, status)
        );
    }
    
    @PutMapping("/{id}/feedback")
    public InterviewResponseDTO updateInterviewFeedback(
            @PathVariable Long id,
            @RequestParam String feedback) {

        return convertToDTO(
                interviewService.updateInterviewFeedback(id, feedback)
        );
    }
    
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteInterview(@PathVariable Long id) {
        interviewService.deleteInterview(id);
    }
}