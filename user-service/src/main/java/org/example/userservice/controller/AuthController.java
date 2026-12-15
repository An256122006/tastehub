package org.example.userservice.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.example.userservice.model.dto.*;
import org.example.userservice.security.principal.UserPrincipal;
import org.example.userservice.service.AuthService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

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
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Mã OTP không đúng hoặc đã hết hạn"));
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
    @PostMapping("/login")
    public ResponseEntity<?>login(@Valid @RequestBody LoginRequestDto request) {
        LoginResponseDto response =
                authService.login(request);
        return  ResponseEntity.ok(response);
    }
    @PostMapping("/refresh")
    public  ResponseEntity<?>refresh(@Valid @RequestBody RefreshTokenRequestDto request) {
        RefreshTokenResponseDto refreshTokenResponseDto=authService.refreshToken(request);
        return  ResponseEntity.ok(refreshTokenResponseDto);
    }
    @PostMapping("/logout")
    public ResponseEntity<Void> logout(
            @Valid @RequestBody LogoutRequestDto request) {
        authService.logout(request);
        return ResponseEntity.noContent().build();
    }

}
