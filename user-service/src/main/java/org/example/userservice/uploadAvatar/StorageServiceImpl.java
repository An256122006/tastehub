package org.example.userservice.uploadAvatar;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

import java.io.IOException;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class StorageServiceImpl implements StorageService {

    private final S3Client s3Client;

    @Value("${supabase.storage.bucket}")
    private String bucket;

    @Value("${supabase.url}")
    private String supabaseUrl;

    @Override
    public String upload(MultipartFile file, String folder) {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("File is empty");
        }

        try {
            String extension = getExtension(file.getOriginalFilename());

            String fileName = UUID.randomUUID() + "." + extension;

            String filePath = folder + "/" + fileName;

            PutObjectRequest request = PutObjectRequest.builder()
                    .bucket(bucket)
                    .key(filePath)
                    .contentType(file.getContentType())
                    .build();

            s3Client.putObject(
                    request,
                    RequestBody.fromBytes(file.getBytes())
            );

            return getPublicUrl(filePath);

        } catch (IOException e) {
            throw new RuntimeException("Upload image failed", e);
        }
    }

    @Override
    public void delete(String filePath) {

        DeleteObjectRequest request = DeleteObjectRequest.builder()
                .bucket(bucket)
                .key(filePath)
                .build();

        s3Client.deleteObject(request);
    }

    @Override
    public String getPublicUrl(String filePath) {

        return supabaseUrl
                + "/storage/v1/object/public/"
                + bucket
                + "/"
                + filePath;
    }

    private String getExtension(String originalFilename) {

        if (originalFilename == null ||
                !originalFilename.contains(".")) {
            return "jpg";
        }

        return originalFilename.substring(
                originalFilename.lastIndexOf(".") + 1
        ).toLowerCase();
    }
}
