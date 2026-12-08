package org.example.userservice.service;

import jakarta.ws.rs.ForbiddenException;
import jakarta.ws.rs.NotFoundException;
import lombok.RequiredArgsConstructor;
import org.example.userservice.model.dto.LoginRequestDto;
import org.example.userservice.model.dto.LoginResponseDto;
import org.example.userservice.model.dto.RegisterRequest;
import org.example.userservice.model.dto.RegisterResponseDto;
import org.example.userservice.model.entity.*;
import org.example.userservice.model.enums.SocialProvider;
import org.example.userservice.model.enums.UserStatus;
import org.example.userservice.repository.RolesRepository;
import org.example.userservice.repository.RefreshTokenRepository;
import org.example.userservice.repository.SocialAccountRepository;
import org.example.userservice.repository.UserRoleRepository;
import org.example.userservice.repository.UserRepository;
import org.example.userservice.security.JwtService;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Date;
import java.util.Locale;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtUtils;
    private final RefreshTokenRepository refreshTokenRepository;
    private final SocialAccountRepository socialAccountRepository;
    private final UserRoleRepository userRoleRepository;
    private final RolesRepository rolesRepository;
    private final EsmsService esmsService;
    private static final String DEFAULT_SOCIAL_ROLE = "CUSTOMER";
    private static final long ACCESS_TOKEN_TTL_MS = 24L * 60 * 60 * 1000;
    private static final long REFRESH_TOKEN_TTL_MS = 7L * 24 * 60 * 60 * 1000;
    private final StringRedisTemplate redisTemplate;
    public void sendOtp(String phone){
        String otp = String.format("%06d", new SecureRandom().nextInt(1_000_000));
        String content = "Ma OTP dang ky tai khoan cua ban la: " + otp
                + ". Ma co hieu luc trong 5 phut.";

        esmsService.sendSms(phone, content);
        redisTemplate.opsForValue().set("REGISTER_OTP:"+phone,otp, Duration.ofMinutes(5));
    }
    public boolean isPhoneVerified(String phone) {

        String key = "REGISTER_VERIFIED:" + phone;

        return Boolean.TRUE.equals(
                redisTemplate.hasKey(key)
        );
    }
    public boolean verifyOtp(String phone, String otp) {

        String key = "REGISTER_OTP:" + phone;

        String savedOtp = redisTemplate.opsForValue().get(key);

        if (savedOtp == null || !savedOtp.equals(otp)) {
            return false;
        }

        redisTemplate.delete(key);
        redisTemplate.opsForValue().set("REGISTER_VERIFIED:" + phone, "true", Duration.ofMinutes(15));

        return true;
    }
    @Transactional(readOnly = true)
    public LoginResponseDto login(LoginRequestDto loginRequestDto){
        Users user=userRepository.findByEmail(loginRequestDto.getEmail()).orElseThrow(()->new NotFoundException("email NotFound"));
        if (!passwordEncoder.matches(loginRequestDto.getPassword(),user.getPassword())){
            throw  new ForbiddenException("Password Forbidden");
        }
        String token= jwtUtils.generateToken(user, new Date().getTime() + 1000 * 60 * 60 * 24,"ACCESS");
        String refreshToken= jwtUtils.generateToken(user, new Date().getTime() + 1000 * 60 * 60 * 24 * 7,"REFRESH");
        RefreshToken refreshToken1 = new RefreshToken();
        refreshToken1.setUserId(user.getId());
        refreshToken1.setRevoked(false);
        refreshToken1.setRefreshToken(refreshToken);
        refreshToken1.setExpiredAt(new Date(System.currentTimeMillis() + 1000 * 60 * 60 * 24 * 7));
        refreshTokenRepository.save(refreshToken1);
        return LoginResponseDto.builder()
                .token(token)
                .refreshToken(refreshToken)
                .status(200)
                .message("Login successful")
                .build();
    }
    @Transactional
    public RegisterResponseDto register(RegisterRequest registerRequest){
        if (userRepository.existsByEmail(registerRequest.getEmail())) {
            throw new ForbiddenException("Email already exists");
        }
        if (userRepository.existsByPhone(registerRequest.getPhone())) {
            throw  new ForbiddenException("Phone already exists");
        }
        if (!isPhoneVerified(registerRequest.getPhone())) {
            throw new ForbiddenException(
                    "Phone number has not been verified"
            );
        }
        Users users=new Users();
        users.setEmail(registerRequest.getEmail());
        users.setPassword(passwordEncoder.encode(registerRequest.getPassword()));
        users.setFullName(registerRequest.getFullName());
        users.setPhone(registerRequest.getPhone());
        users.setStatus(UserStatus.ACTIVE);
        users.setCreateAt(LocalDateTime.now());
        RegisterResponseDto registerResponseDto=new RegisterResponseDto();
        registerResponseDto.setEmail(registerRequest.getEmail());
        registerResponseDto.setPassword(users.getPassword());
        userRepository.save(users);
        return registerResponseDto;
    }

    @Transactional
    public LoginResponseDto loginWithSocial(
            SocialProvider provider,
            String providerUserId,
            String email,
            String fullName
    ) {
        String normalizedEmail = email.trim().toLowerCase(Locale.ROOT);
        SocialAccount linkedAccount = socialAccountRepository
                .findByProviderAndProviderUserId(provider, providerUserId)
                .orElse(null);

        Users user;
        if (linkedAccount != null) {
            user = userRepository.findById(linkedAccount.getUserId())
                    .orElseThrow(() -> new NotFoundException("Tài khoản liên kết không tồn tại"));
        } else {
            user = userRepository.findByEmail(normalizedEmail)
                    .orElseGet(() -> createSocialUser(normalizedEmail, fullName));

            SocialAccount socialAccount = new SocialAccount();
            socialAccount.setProvider(provider);
            socialAccount.setProviderUserId(providerUserId);
            socialAccount.setUserId(user.getId());
            socialAccount.setCreatedAt(LocalDateTime.now());
            socialAccountRepository.save(socialAccount);
        }

        if (user.getStatus() == UserStatus.BLOCKED || user.getStatus() == UserStatus.INACTIVE) {
            throw new ForbiddenException("Tài khoản hiện không thể đăng nhập");
        }

        ensureSocialUserRole(user);

        long now = System.currentTimeMillis();
        String accessToken = jwtUtils.generateToken(user, ACCESS_TOKEN_TTL_MS, "ACCESS");
        String refreshTokenValue = jwtUtils.generateToken(user, REFRESH_TOKEN_TTL_MS, "REFRESH");

        RefreshToken refreshToken = new RefreshToken();
        refreshToken.setUserId(user.getId());
        refreshToken.setRevoked(false);
        refreshToken.setRefreshToken(refreshTokenValue);
        refreshToken.setExpiredAt(new Date(now + REFRESH_TOKEN_TTL_MS));
        refreshTokenRepository.save(refreshToken);

        return LoginResponseDto.builder()
                .token(accessToken)
                .refreshToken(refreshTokenValue)
                .status(200)
                .message("Social login successful")
                .build();
    }

    private Users createSocialUser(String email, String fullName) {
        Users user = new Users();
        user.setEmail(email);
        user.setFullName(fullName == null || fullName.isBlank()
                ? email.substring(0, email.indexOf('@'))
                : fullName);
        user.setPassword(passwordEncoder.encode(UUID.randomUUID().toString()));
        user.setStatus(UserStatus.ACTIVE);
        user.setCreateAt(LocalDateTime.now());
        return userRepository.save(user);
    }

    private void ensureSocialUserRole(Users user) {
        if (userRoleRepository.findByUserId(user.getId()).isPresent()) {
            return;
        }

        Roles customerRole = rolesRepository.findByName(DEFAULT_SOCIAL_ROLE)
                .orElseGet(() -> {
                    Roles role = new Roles();
                    role.setName(DEFAULT_SOCIAL_ROLE);
                    role.setDescription("Default customer role");
                    return rolesRepository.save(role);
                });

        UserRoles userRole = new UserRoles();
        userRole.setUserId(user.getId());
        userRole.setRoleId(customerRole.getId());
        userRoleRepository.save(userRole);
    }
}
