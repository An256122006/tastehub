package org.example.userservice.service;

import com.fasterxml.jackson.databind.JsonNode;
import org.example.userservice.model.dto.LoginResponseDto;
import org.example.userservice.model.enums.SocialProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.jwt.JwtTimestampValidator;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.util.UriComponentsBuilder;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.util.HexFormat;

@Service
public class SocialAuthService {

    private static final String GOOGLE_JWKS_URI = "https://www.googleapis.com/oauth2/v3/certs";
    private static final String GOOGLE_ISSUER = "https://accounts.google.com";

    private final AuthService authService;
    private final RestClient facebookClient;
    private final NimbusJwtDecoder googleJwtDecoder;
    private final String googleClientId;
    private final String facebookAppId;
    private final String facebookAppSecret;
    private final String facebookGraphVersion;

    public SocialAuthService(
            AuthService authService,
            RestClient.Builder restClientBuilder,
            @Value("${social.google.client-id:}") String googleClientId,
            @Value("${social.facebook.app-id:}") String facebookAppId,
            @Value("${social.facebook.app-secret:}") String facebookAppSecret,
            @Value("${social.facebook.graph-version:v27.0}") String facebookGraphVersion
    ) {
        this.authService = authService;
        this.facebookClient = restClientBuilder.build();
        this.googleClientId = googleClientId;
        this.facebookAppId = facebookAppId;
        this.facebookAppSecret = facebookAppSecret;
        this.facebookGraphVersion = facebookGraphVersion;

        this.googleJwtDecoder = NimbusJwtDecoder.withJwkSetUri(GOOGLE_JWKS_URI).build();
        OAuth2TokenValidator<Jwt> googleClaimsValidator = this::validateGoogleClaims;
        this.googleJwtDecoder.setJwtValidator(new DelegatingOAuth2TokenValidator<>(
                new JwtTimestampValidator(),
                googleClaimsValidator
        ));
    }

    public LoginResponseDto loginWithGoogle(String idToken) {
        if (!StringUtils.hasText(googleClientId)) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Google login chưa được cấu hình"
            );
        }

        final Jwt googleToken;
        try {
            googleToken = googleJwtDecoder.decode(idToken);
        } catch (JwtException exception) {
            throw unauthorized("Google ID token không hợp lệ");
        }

        String subject = googleToken.getSubject();
        String email = googleToken.getClaimAsString("email");
        String fullName = googleToken.getClaimAsString("name");
        if (!StringUtils.hasText(subject) || !StringUtils.hasText(email)) {
            throw unauthorized("Google token thiếu thông tin tài khoản");
        }

        return authService.loginWithSocial(SocialProvider.GOOGLE, subject, email, fullName);
    }

    public LoginResponseDto loginWithFacebook(String accessToken) {
        if (!StringUtils.hasText(facebookAppId) || !StringUtils.hasText(facebookAppSecret)) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Facebook login chưa được cấu hình"
            );
        }

        JsonNode tokenData = callFacebook(debugTokenUri(accessToken), null,
                "Facebook access token không hợp lệ").path("data");
        String tokenAppId = tokenData.path("app_id").asText();
        String facebookUserId = tokenData.path("user_id").asText();
        if (!tokenData.path("is_valid").asBoolean(false)
                || !facebookAppId.equals(tokenAppId)
                || !StringUtils.hasText(facebookUserId)) {
            throw unauthorized("Facebook access token không hợp lệ cho ứng dụng này");
        }

        JsonNode profile = callFacebook(profileUri(accessToken), accessToken,
                "Không thể đọc hồ sơ Facebook");
        String profileUserId = profile.path("id").asText();
        String email = profile.path("email").asText();
        String fullName = profile.path("name").asText();
        if (!facebookUserId.equals(profileUserId)) {
            throw unauthorized("Facebook token không khớp với hồ sơ người dùng");
        }
        if (!StringUtils.hasText(email)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Facebook không trả email; hãy cấp quyền email cho ứng dụng"
            );
        }

        return authService.loginWithSocial(SocialProvider.FACEBOOK, facebookUserId, email, fullName);
    }

    private OAuth2TokenValidatorResult validateGoogleClaims(Jwt jwt) {
        String issuer = jwt.getIssuer() == null ? "" : jwt.getIssuer().toString();
        boolean validIssuer = GOOGLE_ISSUER.equals(issuer) || "accounts.google.com".equals(issuer);
        boolean validAudience = jwt.getAudience().contains(googleClientId);
        Object emailVerifiedClaim = jwt.getClaims().get("email_verified");
        boolean emailVerified = Boolean.TRUE.equals(emailVerifiedClaim)
                || "true".equalsIgnoreCase(String.valueOf(emailVerifiedClaim));

        if (validIssuer && validAudience && emailVerified) {
            return OAuth2TokenValidatorResult.success();
        }
        return OAuth2TokenValidatorResult.failure(new OAuth2Error(
                "invalid_token",
                "Google token issuer, audience, or email verification is invalid",
                null
        ));
    }

    private URI debugTokenUri(String accessToken) {
        return UriComponentsBuilder.fromUriString("https://graph.facebook.com")
                .pathSegment(facebookGraphVersion, "debug_token")
                .queryParam("input_token", accessToken)
                .queryParam("access_token", facebookAppId + "|" + facebookAppSecret)
                .build()
                .encode()
                .toUri();
    }

    private URI profileUri(String accessToken) {
        return UriComponentsBuilder.fromUriString("https://graph.facebook.com")
                .pathSegment(facebookGraphVersion, "me")
                .queryParam("fields", "id,name,email")
                .queryParam("appsecret_proof", createAppSecretProof(accessToken))
                .build()
                .encode()
                .toUri();
    }

    private JsonNode callFacebook(URI uri, String bearerToken, String errorMessage) {
        try {
            RestClient.RequestHeadersSpec<?> request = facebookClient.get().uri(uri);
            if (StringUtils.hasText(bearerToken)) {
                request = request.header(HttpHeaders.AUTHORIZATION, "Bearer " + bearerToken);
            }
            JsonNode response = request.retrieve().body(JsonNode.class);
            if (response == null) {
                throw unauthorized(errorMessage);
            }
            return response;
        } catch (RestClientResponseException exception) {
            throw unauthorized(errorMessage);
        } catch (RestClientException exception) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Không thể kết nối Facebook để xác minh đăng nhập"
            );
        }
    }

    private String createAppSecretProof(String accessToken) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(
                    facebookAppSecret.getBytes(StandardCharsets.UTF_8),
                    "HmacSHA256"
            ));
            return HexFormat.of().formatHex(mac.doFinal(accessToken.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception exception) {
            throw new IllegalStateException("Không thể tạo Facebook appsecret_proof", exception);
        }
    }

    private ResponseStatusException unauthorized(String message) {
        return new ResponseStatusException(HttpStatus.UNAUTHORIZED, message);
    }
}
