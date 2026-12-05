package org.example.userservice.repository;

import org.example.userservice.model.entity.Users;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface UserRepository extends JpaRepository<Users, Long> {
    @Query("from Users u where lower(u.email) = lower(:email)")
    Optional<Users> findByEmail(@Param("email") String email);
    boolean existsByEmail(String email);
    boolean existsByPhone(String phone);
}
