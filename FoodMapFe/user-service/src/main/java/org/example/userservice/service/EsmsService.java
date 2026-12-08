package org.example.userservice.service;

import lombok.RequiredArgsConstructor;
import org.example.userservice.config.EsmsProperties;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;
import org.w3c.dom.Document;
import org.w3c.dom.NodeList;
import org.xml.sax.InputSource;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import javax.xml.XMLConstants;
import javax.xml.parsers.DocumentBuilderFactory;
import java.io.StringReader;
import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class EsmsService {

    private final RestClient.Builder restClientBuilder;
    private final EsmsProperties properties;
    private final ObjectMapper objectMapper;

    public String sendSms(String phone, String content) {
        if (!StringUtils.hasText(properties.url())) {
            throw new IllegalStateException("ESMS_URL chưa được cấu hình");
        }
        if (!StringUtils.hasText(properties.apiKey()) || !StringUtils.hasText(properties.secretKey())) {
            throw new IllegalStateException("ESMS_API_KEY hoặc ESMS_SECRET_KEY chưa được cấu hình");
        }

        String smsType = StringUtils.hasText(properties.smsType()) ? properties.smsType().trim() : "8";
        boolean isAscii = content != null && content.chars().allMatch(ch -> ch < 128);

        Map<String, Object> request = new HashMap<>();
        request.put("ApiKey", properties.apiKey().trim());
        request.put("SecretKey", properties.secretKey().trim());
        request.put("Phone", phone);
        request.put("Content", content);
        request.put("SmsType", smsType);
        request.put("IsUnicode", isAscii ? "0" : "1");
        if (!"8".equals(smsType) && StringUtils.hasText(properties.brandName())) {
            request.put("Brandname", properties.brandName().trim());
        }

        String endpoint = normalizeEndpoint(properties.url());

        String rawBody = restClientBuilder.build()
                .post()
                .uri(endpoint)
                .contentType(MediaType.APPLICATION_JSON)
                .accept(MediaType.APPLICATION_JSON)
                .body(request)
                .retrieve()
                .body(String.class);

        if (!StringUtils.hasText(rawBody)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "eSMS không trả về kết quả gửi tin"
            );
        }

        EsmsResult result = parseResponse(rawBody.trim());
        if (!"100".equals(result.codeResult())) {
            String error = StringUtils.hasText(result.errorMessage())
                    ? result.errorMessage()
                    : "Không có mô tả lỗi";
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "eSMS từ chối tin nhắn (CodeResult=" + result.codeResult() + "): " + error
            );
        }

        return result.smsId();
    }

    private EsmsResult parseResponse(String trimmedBody) {
        if (trimmedBody.startsWith("{") || trimmedBody.startsWith("[")) {
            JsonNode response = objectMapper.readTree(trimmedBody);
            if (response == null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY,
                        "eSMS không trả về kết quả gửi tin"
                );
            }
            return new EsmsResult(
                    response.path("CodeResult").asText(),
                    response.path("ErrorMessage").asText(""),
                    response.path("SMSID").asText("")
            );
        }

        if (trimmedBody.startsWith("<")) {
            return parseXmlResponse(trimmedBody);
        }

        throw new ResponseStatusException(
                HttpStatus.BAD_GATEWAY,
                "eSMS trả về định dạng không hỗ trợ: " + trimmedBody.substring(0, Math.min(trimmedBody.length(), 300))
        );
    }

    private EsmsResult parseXmlResponse(String xmlBody) {
        try {
            DocumentBuilderFactory factory = DocumentBuilderFactory.newInstance();
            factory.setFeature(XMLConstants.FEATURE_SECURE_PROCESSING, true);
            factory.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
            factory.setExpandEntityReferences(false);
            Document doc = factory.newDocumentBuilder().parse(new InputSource(new StringReader(xmlBody)));

            String codeResult = extractXmlTag(doc, "CodeResult");
            if (!StringUtils.hasText(codeResult)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY,
                        "eSMS trả về XML không hợp lệ: " + xmlBody.substring(0, Math.min(xmlBody.length(), 300))
                );
            }
            return new EsmsResult(
                    codeResult,
                    extractXmlTag(doc, "ErrorMessage"),
                    extractXmlTag(doc, "SMSID")
            );
        } catch (ResponseStatusException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Không đọc được phản hồi XML từ eSMS: " + xmlBody.substring(0, Math.min(xmlBody.length(), 300)),
                    ex
            );
        }
    }

    private String extractXmlTag(Document doc, String tagName) {
        NodeList nodes = doc.getElementsByTagName(tagName);
        if (nodes.getLength() == 0 || nodes.item(0) == null) {
            return "";
        }
        return nodes.item(0).getTextContent().trim();
    }

    private record EsmsResult(String codeResult, String errorMessage, String smsId) {}

    private String normalizeEndpoint(String rawUrl) {
        String trimmed = rawUrl.trim();
        if (trimmed.endsWith("SendMultipleMessage_V4_post_json")) {
            return trimmed + "/";
        }
        return trimmed;
    }
}