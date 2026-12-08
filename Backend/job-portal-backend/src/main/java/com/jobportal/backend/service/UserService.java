
package com.jobportal.backend.service;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.jobportal.backend.entity.Role;
import com.jobportal.backend.entity.User;
import com.jobportal.backend.entity.JobSeekerProfile;
import com.jobportal.backend.entity.RecruiterProfile;

import com.jobportal.backend.repository.RoleRepository;
import com.jobportal.backend.repository.UserRepository;
import com.jobportal.backend.repository.JobSeekerProfileRepository;
import com.jobportal.backend.repository.RecruiterProfileRepository;
import com.jobportal.backend.repository.CompanyRepository;
import com.jobportal.backend.repository.JobApplicationRepository;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final JobSeekerProfileRepository jobSeekerProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final RecruiterProfileRepository recruiterProfileRepository;
    private final CompanyRepository companyRepository;
    private final JobApplicationRepository jobApplicationRepository;

    public UserService(
            UserRepository userRepository,
            RoleRepository roleRepository,
            JobSeekerProfileRepository jobSeekerProfileRepository,
            RecruiterProfileRepository recruiterProfileRepository,
            PasswordEncoder passwordEncoder,
            CompanyRepository companyRepository,
            JobApplicationRepository jobApplicationRepository) {

        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.jobSeekerProfileRepository = jobSeekerProfileRepository;
        this.recruiterProfileRepository = recruiterProfileRepository;
        this.passwordEncoder = passwordEncoder;
        this.companyRepository = companyRepository;
        this.jobApplicationRepository = jobApplicationRepository;
    }

    public User savePublicUser(User user) {

        if (user.getRole() == null || user.getRole().getId() == null) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Role is required!"
            );
        }

        Role role = roleRepository.findById(user.getRole().getId())
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Role not found!"
            ));

        if ("ADMIN".equalsIgnoreCase(role.getName())) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Public registration for Admin is not allowed!"
            );
        }

        return saveUser(user);
    }
    
    public User saveUser(User user) {

        Long roleId = user.getRole().getId();

        Role role = roleRepository.findById(roleId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Role not found!"
                ));

        user.setRole(role);

        user.setPassword(
                passwordEncoder.encode(user.getPassword())
        );

        User savedUser = userRepository.save(user);

        // Automatically create profile based on user role
        if ("JOB_SEEKER".equalsIgnoreCase(role.getName())) {

            JobSeekerProfile profile = new JobSeekerProfile();
            profile.setUser(savedUser);

            jobSeekerProfileRepository.save(profile);

        } else if ("RECRUITER".equalsIgnoreCase(role.getName())) {

            RecruiterProfile profile = new RecruiterProfile();
            profile.setUser(savedUser);

            recruiterProfileRepository.save(profile);
        }

        return savedUser;
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public Optional<User> getUserByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    public boolean emailExists(String email) {
        return userRepository.existsByEmail(email);
    }

    public User getUserById(Long id) {

        return userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found!"
                ));
    }

    public User updateUserStatus(Long id, boolean active) {

        User user = getUserById(id);

        user.setActive(active);

        return userRepository.save(user);
    }

    @Transactional
    public void deleteUser(Long id) {

        User user = getUserById(id);
        
        if ("ADMIN".equalsIgnoreCase(user.getRole().getName())) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Admin account cannot be deleted!"
            );
        }

        String roleName = user.getRole().getName();

        // JOB SEEKER DELETE
        if ("JOB_SEEKER".equalsIgnoreCase(roleName)) {

            Optional<JobSeekerProfile> profileOptional =
                    jobSeekerProfileRepository.findByUserId(id);

            if (profileOptional.isPresent()) {

                JobSeekerProfile profile = profileOptional.get();

                long applicationCount =
                        jobApplicationRepository.countByJobSeekerId(
                                profile.getId()
                        );

                if (applicationCount > 0) {
                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT,
                            "Cannot delete Job Seeker. This user has existing job applications. Please deactivate the account instead."
                    );
                }

                jobSeekerProfileRepository.delete(profile);
            }
        }

        // RECRUITER DELETE
        else if ("RECRUITER".equalsIgnoreCase(roleName)) {

            Optional<RecruiterProfile> profileOptional =
                    recruiterProfileRepository.findByUserId(id);

            if (profileOptional.isPresent()) {

                RecruiterProfile profile = profileOptional.get();

                boolean companyExists =
                        companyRepository.findByRecruiterId(
                                profile.getId()
                        ).isPresent();

                if (companyExists) {
                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT,
                            "Cannot delete Recruiter. This user has an associated company. Please deactivate the account instead."
                    );
                }

                recruiterProfileRepository.delete(profile);
            }
        }

        // DELETE USER
        userRepository.delete(user);
    }
}
