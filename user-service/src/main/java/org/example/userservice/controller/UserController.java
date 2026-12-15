package org.example.userservice.controller;

import lombok.RequiredArgsConstructor;
import org.example.userservice.exception.BadRequestException;
import org.example.userservice.model.dto.UpdateProfileRequest;
import org.example.userservice.service.AuthService;
import org.example.userservice.service.UserService;
import org.example.userservice.model.dto.UpdateProfileResponse;
import org.example.userservice.model.enums.Gender;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.util.StringUtils;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
public class UserController {
    private final AuthService authService;
    private final UserService userService;

    @GetMapping("/profiles")
    public ResponseEntity<?> getProfiles(@AuthenticationPrincipal String email){
        return ResponseEntity.ok(authService.getCurrentUser(email));
    }

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<UpdateProfileResponse> uploadAvatar(
            @AuthenticationPrincipal String email,
            @RequestPart("avatar") MultipartFile avatar
    ) {
        return ResponseEntity.ok(userService.updateAvatar(email, avatar));
    }

    @PostMapping(value = "/profiles", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<UpdateProfileResponse> updateProfile(
            @AuthenticationPrincipal String email,
            @RequestPart(value = "fullName", required = false) String fullName,
            @RequestPart(value = "phone", required = false) String phone,
            @RequestPart(value = "gender", required = false) String gender,
            @RequestPart(value = "avatar", required = false) MultipartFile avatar
    ) {
        UpdateProfileRequest request = new UpdateProfileRequest();
        request.setFullName(fullName);
        request.setPhone(phone);
        request.setAvatar(avatar);

        if (StringUtils.hasText(gender)) {
            try {
                request.setGender(Gender.valueOf(gender.trim()));
            } catch (IllegalArgumentException exception) {
                throw new BadRequestException("Giới tính không hợp lệ");
            }
        }

        return ResponseEntity.ok(userService.updateProfile(email, request));
    }
}
