package org.example.userservice.controller;

import jakarta.validation.Valid;
import jakarta.ws.rs.ForbiddenException;
import lombok.RequiredArgsConstructor;
import org.example.userservice.model.dto.RegisterRequest;
import org.example.userservice.model.dto.RegisterResponseDto;
import org.example.userservice.model.dto.SendOtpRequest;
import org.example.userservice.model.dto.VerityOtp;
import org.example.userservice.service.AuthService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register/send-otp")
    public ResponseEntity<?> sendOtp(
            @Valid @RequestBody SendOtpRequest request) {

        authService.sendOtp(request.getPhone());

        return ResponseEntity.ok(
                "OTP has been sent to your phone"
        );
    }


    @PostMapping("/register/verify-otp")
    public ResponseEntity<?> verifyOtp(
            @Valid @RequestBody VerityOtp request) {

        boolean verified = authService.verifyOtp(
                request.getPhone(),
                request.getOtp()
        );

        if (!verified) {
            throw new ForbiddenException("Invalid or expired OTP");
        }

        return ResponseEntity.ok(
                "Phone number verified successfully"
        );
    }
    @PostMapping("/register")
    public ResponseEntity<RegisterResponseDto> register(
            @Valid @RequestBody RegisterRequest request) {

        RegisterResponseDto response =
                authService.register(request);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(response);
    }
}