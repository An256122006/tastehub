package org.example.userservice.service;

import lombok.RequiredArgsConstructor;
import org.example.userservice.exception.BadRequestException;
import org.example.userservice.exception.NotFoundException;
import org.example.userservice.model.dto.UpdateProfileRequest;
import org.example.userservice.model.dto.UpdateProfileResponse;
import org.example.userservice.model.entity.Users;
import org.example.userservice.repository.UserRepository;
import org.example.userservice.uploadAvatar.StorageService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class UserService {
    private static final long MAX_AVATAR_SIZE = 5 * 1024 * 1024;

    private final UserRepository userRepository;
    private final StorageService storageService;

    @Value("${supabase.url}")
    private String supabaseUrl;

    @Value("${supabase.storage.bucket}")
    private String bucket;
    @Transactional
    public UpdateProfileResponse updateAvatar(String email, MultipartFile avatarFile) {
        Users user = userRepository.findByEmail(email)
                .orElseThrow(() -> new NotFoundException("Khong tim thay nguoi dung"));

        if (avatarFile == null || avatarFile.isEmpty()) {
            throw new BadRequestException("Vui long chon anh dai dien");
        }
        validateAvatar(avatarFile);

        String oldAvatarUrl = user.getAvatarUrl();
        String newAvatarUrl = storageService.upload(avatarFile, "user/" + user.getId());
        if (newAvatarUrl == null || newAvatarUrl.isBlank()) {
            throw new RuntimeException("Upload avatar that bai: Supabase khong tra ve URL");
        }

        user.setAvatarUrl(newAvatarUrl);
        user.setUpdateAt(LocalDateTime.now());
        user = userRepository.save(user);

        String oldFilePath = extractFilePath(oldAvatarUrl);
        if (oldFilePath != null) {
            try {
                storageService.delete(oldFilePath);
            } catch (Exception ignored) {
            }
        }

        return UpdateProfileResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .phone(user.getPhone())
                .avatarUrl(user.getAvatarUrl())
                .gender(user.getGender())
                .updatedAt(user.getUpdateAt())
                .build();
    }
    @Transactional
    public UpdateProfileResponse updateProfile(String email, UpdateProfileRequest request) {
        Users user = userRepository.findByEmail(email)
                .orElseThrow(() -> new NotFoundException("Khong tim thay nguoi dung"));

        boolean changed = false;
        String oldAvatarUrl = null;

        if (request.getFullName() != null) {
            String fullName = request.getFullName().trim();
            if (fullName.isBlank()) {
                throw new BadRequestException("Họ tên không được để trống");
            }
            if (fullName.length() < 3 || fullName.length() > 30) {
                throw new BadRequestException("Họ tên phải từ 3 đến 30 ký tự");
            }
            if (!Objects.equals(user.getFullName(), fullName)) {
                user.setFullName(fullName);
                changed = true;
            }
        }
        if (request.getPhone() != null && !request.getPhone().isBlank()) {
            String phone = request.getPhone().trim().replaceFirst("^\\+84", "0");
            if (!phone.matches("^0\\d{9}$")) {
                throw new BadRequestException("Số điện thoại không đúng định dạng (VD: 0912345678)");
            }
            if (!Objects.equals(user.getPhone(), phone)) {
                user.setPhone(phone);
                changed = true;
            }
        }
        if (request.getGender() != null && !Objects.equals(user.getGender(), request.getGender())) {
            user.setGender(request.getGender());
            changed = true;
        }

        MultipartFile avatarFile = request.getAvatar();
        if (avatarFile != null && !avatarFile.isEmpty()) {
            validateAvatar(avatarFile);

            oldAvatarUrl = user.getAvatarUrl();
            String newAvatarUrl = storageService.upload(avatarFile, "user/" + user.getId());
            if (newAvatarUrl == null || newAvatarUrl.isBlank()) {
                throw new RuntimeException("Upload avatar that bai: Supabase khong tra ve URL");
            }
            user.setAvatarUrl(newAvatarUrl);
            changed = true;
        }

        if (changed) {
            user.setUpdateAt(LocalDateTime.now());
            user = userRepository.save(user);
        }

        String oldFilePath = extractFilePath(oldAvatarUrl);
        if (oldFilePath != null) {
            try {
                storageService.delete(oldFilePath);
            } catch (Exception ignored) {
            }
        }

        return UpdateProfileResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .phone(user.getPhone())
                .avatarUrl(user.getAvatarUrl())
                .gender(user.getGender())
                .updatedAt(user.getUpdateAt())
                .build();
    }

    private void validateAvatar(MultipartFile file) {
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new BadRequestException("Avatar phai la file anh");
        }
        if (file.getSize() > MAX_AVATAR_SIZE) {
            throw new BadRequestException("Avatar khong duoc vuot qua 5MB");
        }
    }

    private String extractFilePath(String publicUrl) {
        if (publicUrl == null) {
            return null;
        }
        String prefix = supabaseUrl + "/storage/v1/object/public/" + bucket + "/";
        if (publicUrl.startsWith(prefix)) {
            return publicUrl.substring(prefix.length());
        }
        return null;
    }
}
