
package com.jobportal.backend.service;

import java.util.List;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.jobportal.backend.entity.JobSeekerProfile;
import com.jobportal.backend.entity.User;
import com.jobportal.backend.repository.JobSeekerProfileRepository;
import com.jobportal.backend.repository.UserRepository;

@Service
public class JobSeekerProfileService {

    private final JobSeekerProfileRepository profileRepository;
    private final UserRepository userRepository;

    public JobSeekerProfileService(
            JobSeekerProfileRepository profileRepository,
            UserRepository userRepository) {

        this.profileRepository = profileRepository;
        this.userRepository = userRepository;
    }

    public JobSeekerProfile saveProfile(JobSeekerProfile profile) {

        if (profile.getUser() == null ||
                profile.getUser().getId() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "User ID is required!"
            );
        }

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

        if (user.getRole() == null ||
                !"JOB_SEEKER".equals(user.getRole().getName())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only JOB_SEEKER can create this profile!"
            );
        }

        profile.setUser(user);

        return profileRepository.save(profile);
    }

    public List<JobSeekerProfile> getAllProfiles() {
        return profileRepository.findAll();
    }

    public Optional<JobSeekerProfile> getProfileByUserId(Long userId) {
        return profileRepository.findByUserId(userId);
    }
    
    public Optional<JobSeekerProfile> getProfileById(Long profileId) {
        return profileRepository.findById(profileId);
    }

    // Update Job Seeker Profile
    public JobSeekerProfile updateProfile(
            Long userId,
            JobSeekerProfile updatedProfile) {

        JobSeekerProfile existingProfile =
                profileRepository.findByUserId(userId)
                        .orElseThrow(() -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Profile not found!"
                        ));

        existingProfile.setPhoneNumber(updatedProfile.getPhoneNumber());
        existingProfile.setDateOfBirth(updatedProfile.getDateOfBirth());
        existingProfile.setGender(updatedProfile.getGender());
        existingProfile.setAddress(updatedProfile.getAddress());
        existingProfile.setEducation(updatedProfile.getEducation());
        existingProfile.setSkills(updatedProfile.getSkills());
        existingProfile.setExperience(updatedProfile.getExperience());

        return profileRepository.save(existingProfile);
    }
    
    public JobSeekerProfile uploadResume(Long profileId, byte[] resumeData, String fileName) {
        JobSeekerProfile profile = profileRepository.findById(profileId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Candidate profile not found!"
            ));

        profile.setResumeData(resumeData);
        profile.setResumeFileName(fileName);

        return profileRepository.save(profile);
    }

    public JobSeekerProfile getResume(Long profileId) {
        JobSeekerProfile profile = profileRepository.findById(profileId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Candidate profile not found!"
            ));

        if (profile.getResumeData() == null || profile.getResumeData().length == 0) {
            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Resume not uploaded!"
            );
        }

        return profile;
    }
    
    public void verifyUserOwnership(Long userId, String email) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found!"
                ));

        if (!user.getEmail().equalsIgnoreCase(email)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You cannot access another user's profile!"
            );
        }

        if (user.getRole() == null ||
                !"JOB_SEEKER".equals(user.getRole().getName())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only Job Seeker can access this profile!"
            );
        }
    }
}
