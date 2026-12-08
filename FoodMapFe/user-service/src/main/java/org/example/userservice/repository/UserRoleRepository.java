package org.example.userservice.repository;

import org.example.userservice.model.entity.UserRoles;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRoleRepository extends JpaRepository<UserRoles, Long> {
    Optional<UserRoles> findByUserId(Long id);
}
