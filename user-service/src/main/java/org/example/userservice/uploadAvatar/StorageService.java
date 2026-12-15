package org.example.userservice.uploadAvatar;

import org.springframework.web.multipart.MultipartFile;

public interface StorageService {

    String upload(MultipartFile file, String folder);

    void delete(String filePath);

    String getPublicUrl(String filePath);
}
