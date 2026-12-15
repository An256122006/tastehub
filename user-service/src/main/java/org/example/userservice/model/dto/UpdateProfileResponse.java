package org.example.userservice.model.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.example.userservice.model.enums.Gender;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateProfileResponse {

    private Long id;

    private String email;

    private String fullName;

    private String phone;

    private String avatarUrl;

    private Gender gender;

    private LocalDateTime updatedAt;
}
