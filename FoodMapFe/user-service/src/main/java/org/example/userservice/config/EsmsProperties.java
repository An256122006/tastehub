package org.example.userservice.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "esms")
public record EsmsProperties(
        String apiKey,
        String secretKey,
        String brandName,
        String url,
        String smsType
) {}
