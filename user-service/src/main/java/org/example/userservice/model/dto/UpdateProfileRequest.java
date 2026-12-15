package org.example.userservice.model.dto;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.example.userservice.model.enums.Gender;

import org.springframework.web.multipart.MultipartFile;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class UpdateProfileRequest {
    @NotBlank(message = "Họ tên không được để trống")
    @Size(min = 3, max = 30, message = "Họ tên phải từ 3 đến 30 ký tự")
    private String fullName;
    @Size(max = 30)
    @Pattern(regexp = "^0\\d{9}$", message = "Số điện thoại không đúng định dạng (VD: 0912345678)")
    private String phone;
    private MultipartFile avatar;
    private Gender gender;
}
