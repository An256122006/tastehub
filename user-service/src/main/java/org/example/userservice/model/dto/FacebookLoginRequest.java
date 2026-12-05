package org.example.userservice.model.dto;

import jakarta.validation.constraints.NotBlank;

public record FacebookLoginRequest(
        @NotBlank String accessToken
) {
}
