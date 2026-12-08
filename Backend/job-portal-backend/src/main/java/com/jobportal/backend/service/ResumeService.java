
package com.jobportal.backend.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.jobportal.backend.entity.JobSeekerProfile;
import com.jobportal.backend.entity.Resume;
import com.jobportal.backend.repository.JobSeekerProfileRepository;
import com.jobportal.backend.repository.ResumeRepository;

@Service
public class ResumeService {

    private final ResumeRepository resumeRepository;
    private final JobSeekerProfileRepository profileRepository;

    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024;

    private static final Path UPLOAD_DIRECTORY =
            Paths.get("uploads", "resumes").toAbsolutePath().normalize();

    public ResumeService(
            ResumeRepository resumeRepository,
            JobSeekerProfileRepository profileRepository) {

        this.resumeRepository = resumeRepository;
        this.profileRepository = profileRepository;
    }

    public Resume uploadResumeFile(
            MultipartFile file, Long seekerId) throws IOException {

        // Check empty file
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please select a resume file!");
        }

        // Check file size
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "File size must not exceed 5 MB!");
        }

        // Get original filename
        String originalFileName = file.getOriginalFilename();

        if (originalFileName == null || originalFileName.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid file name!");
        }

        // Validate extension
        int dotIndex = originalFileName.lastIndexOf(".");

        if (dotIndex == -1) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only PDF, DOC and DOCX files are allowed!");
        }

        String extension = originalFileName
                .substring(dotIndex + 1)
                .toLowerCase();

        if (!extension.equals("pdf")
                && !extension.equals("doc")
                && !extension.equals("docx")) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only PDF, DOC and DOCX files are allowed!");
        }

        // Check Job Seeker
        JobSeekerProfile seeker = profileRepository.findById(seekerId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Job Seeker profile not found!"));

        // Check existing resume
        Optional<Resume> existingResume =
                resumeRepository.findByJobSeekerId(seekerId);

        if (existingResume.isPresent()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Resume already exists for this Job Seeker!");
        }

        // Generate unique filename
        String storedFileName = UUID.randomUUID()
                + "." + extension;

        // Create upload folder
        Files.createDirectories(UPLOAD_DIRECTORY);

        // Save actual file
        Path filePath = UPLOAD_DIRECTORY.resolve(storedFileName);

        Files.copy(file.getInputStream(), filePath);

        // Save resume details in database
        Resume resume = new Resume();

        resume.setFileName(originalFileName);
        resume.setFilePath(
                "uploads/resumes/" + storedFileName);
        resume.setUploadedAt(LocalDateTime.now());
        resume.setJobSeeker(seeker);

        return resumeRepository.save(resume);
    }

    public Resume getResumeByJobSeekerId(Long seekerId) {

        return resumeRepository.findByJobSeekerId(seekerId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Resume not found!"));
    }
}
