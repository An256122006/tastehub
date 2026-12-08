package org.example.userservice.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.example.userservice.model.dto.FacebookLoginRequest;
import org.example.userservice.model.dto.GoogleLoginRequest;
import org.example.userservice.model.dto.LoginResponseDto;
import org.example.userservice.service.SocialAuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class SocialAuthController {

    private final SocialAuthService socialAuthService;

    @PostMapping("/google")
    public ResponseEntity<LoginResponseDto> googleLogin(
            @Valid @RequestBody GoogleLoginRequest request
    ) {
        return ResponseEntity.ok(socialAuthService.loginWithGoogle(request.idToken()));
    }

    @PostMapping("/facebook")
    public ResponseEntity<LoginResponseDto> facebookLogin(
            @Valid @RequestBody FacebookLoginRequest request
    ) {
        return ResponseEntity.ok(socialAuthService.loginWithFacebook(request.accessToken()));
    }
}
