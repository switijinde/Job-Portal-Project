package com.jobportal.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.jobportal.backend.entity.Role;

public interface RoleRepository extends JpaRepository<Role, Long> {

}