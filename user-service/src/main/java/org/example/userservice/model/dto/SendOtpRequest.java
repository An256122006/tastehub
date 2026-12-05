package org.example.userservice.model.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class SendOtpRequest {
    @NotBlank
    @Pattern(regexp = "^0[0-9]{9}$")
    private String phone;
}
