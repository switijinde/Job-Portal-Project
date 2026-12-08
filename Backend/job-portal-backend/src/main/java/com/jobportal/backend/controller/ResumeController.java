
package com.jobportal.backend.controller;

import java.io.IOException;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.jobportal.backend.dto.ResumeResponseDTO;
import com.jobportal.backend.entity.Resume;
import com.jobportal.backend.service.ResumeService;

@RestController
@RequestMapping("/api/resumes")
public class ResumeController {

    private final ResumeService resumeService;

    public ResumeController(ResumeService resumeService) {
        this.resumeService = resumeService;
    }

    private ResumeResponseDTO convertToDTO(Resume resume) {

        return new ResumeResponseDTO(
                resume.getId(),
                resume.getFileName(),
                resume.getFilePath(),
                resume.getUploadedAt(),
                resume.getJobSeeker().getId()
        );
    }

    @PostMapping(value = "/upload", consumes = "multipart/form-data")
    @ResponseStatus(HttpStatus.CREATED)
    public ResumeResponseDTO uploadResume(
            @RequestParam("file") MultipartFile file,
            @RequestParam("jobSeekerId") Long jobSeekerId)
            throws IOException {

        return convertToDTO(
                resumeService.uploadResumeFile(file, jobSeekerId));
    }

    @GetMapping("/job-seeker/{seekerId}")
    public ResumeResponseDTO getResumeByJobSeekerId(
            @PathVariable Long seekerId) {

        return convertToDTO(
                resumeService.getResumeByJobSeekerId(seekerId));
    }
}
