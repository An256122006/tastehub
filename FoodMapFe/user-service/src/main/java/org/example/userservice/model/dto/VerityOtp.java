package org.example.userservice.model.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class VerityOtp {
    @NotBlank
    private String phone;
    @NotBlank
    @Pattern(regexp = "^[0-9]{6}$")
    private String otp;
}
