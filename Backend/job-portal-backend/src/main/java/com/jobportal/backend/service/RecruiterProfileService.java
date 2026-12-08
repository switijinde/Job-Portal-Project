package com.jobportal.backend.service;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.jobportal.backend.entity.RecruiterProfile;
import com.jobportal.backend.entity.User;
import com.jobportal.backend.repository.RecruiterProfileRepository;
import com.jobportal.backend.repository.UserRepository;

import java.util.List;
import java.util.Optional;

@Service
public class RecruiterProfileService {

    private final RecruiterProfileRepository profileRepository;
    private final UserRepository userRepository;

    public RecruiterProfileService(
            RecruiterProfileRepository profileRepository,
            UserRepository userRepository) {

        this.profileRepository = profileRepository;
        this.userRepository = userRepository;
    }

    public RecruiterProfile saveProfile(RecruiterProfile profile) {

        Long userId = profile.getUser().getId();

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "User not found!"
                ));

        if (profileRepository.findByUserId(userId).isPresent()) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Profile already exists for this user!"
            );
        }

        if (!"RECRUITER".equals(user.getRole().getName())) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Only RECRUITER can create this profile!"
            );
        }

        profile.setUser(user);

        return profileRepository.save(profile);
    }

    public List<RecruiterProfile> getAllProfiles() {
        return profileRepository.findAll();
    }

    public Optional<RecruiterProfile> getProfileByUserId(Long userId) {
        return profileRepository.findByUserId(userId);
    }
}