
package com.jobportal.backend.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ResumeStorageService {

    private final Path uploadDirectory =
            Paths.get("uploads", "resumes").toAbsolutePath().normalize();

    public String storeResume(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Resume file is required!"
            );
        }

        String originalFilename =
                StringUtils.cleanPath(file.getOriginalFilename() == null
                        ? ""
                        : file.getOriginalFilename());

        if (!originalFilename.toLowerCase().endsWith(".pdf")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only PDF resume files are allowed!"
            );
        }

        if (file.getSize() > 5 * 1024 * 1024) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Resume file must not exceed 5 MB!"
            );
        }

        try {
            Files.createDirectories(uploadDirectory);

            String fileName = UUID.randomUUID() + ".pdf";

            Path targetLocation =
                    uploadDirectory.resolve(fileName).normalize();

            if (!targetLocation.startsWith(uploadDirectory)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Invalid resume file path!"
                );
            }

            Files.copy(
                    file.getInputStream(),
                    targetLocation,
                    StandardCopyOption.REPLACE_EXISTING
            );

            return targetLocation.toString();

        } catch (IOException exception) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to upload resume!"
            );
        }
    }
}

