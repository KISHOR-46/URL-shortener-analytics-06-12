package com.training.urlshortener.service;

import com.training.urlshortener.dto.UrlResponse;
import com.training.urlshortener.model.ClickEvent;
import com.training.urlshortener.model.UrlMapping;
import com.training.urlshortener.repository.ClickEventRepository;
import com.training.urlshortener.repository.UrlMappingRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.URI;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class UrlShortenerService {
    private final UrlMappingRepository urlRepository;
    private final ClickEventRepository clickRepository;
    @Value("${app.base-url:http://localhost:8080}")
    private String baseUrl;

    public UrlShortenerService(UrlMappingRepository urlRepository, ClickEventRepository clickRepository) {
        this.urlRepository = urlRepository;
        this.clickRepository = clickRepository;
    }

    private String normalizeAndValidate(String raw) {
        String value = raw == null ? "" : raw.trim();
        if (!value.matches("(?i)^https?://.+")) value = "https://" + value;
        try {
            URI uri = URI.create(value);
            if (uri.getHost() == null || (!"http".equalsIgnoreCase(uri.getScheme())
                    && !"https".equalsIgnoreCase(uri.getScheme()))) throw new IllegalArgumentException();
            return value;
        } catch (Exception ex) {
            throw new IllegalArgumentException("Enter a valid URL, for example https://example.com");
        }
    }

    private String generateCode() {
        String alphabet = "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        String code;
        do {
            StringBuilder out = new StringBuilder();
            for (int i = 0; i < 7; i++) out.append(alphabet.charAt(new Random().nextInt(alphabet.length())));
            code = out.toString();
        } while (urlRepository.existsByShortCode(code));
        return code;
    }

    private UrlResponse toResponse(UrlMapping mapping) {
        return new UrlResponse(mapping.getId(), mapping.getOriginalUrl(), mapping.getShortCode(),
                baseUrl + "/" + mapping.getShortCode(),
                clickRepository.countByUrlMappingId(mapping.getId()), mapping.getCreatedAt());
    }

    @Transactional
    public UrlResponse create(String rawUrl) {
        UrlMapping mapping = new UrlMapping();
        mapping.setOriginalUrl(normalizeAndValidate(rawUrl));
        mapping.setShortCode(generateCode());
        return toResponse(urlRepository.save(mapping));
    }

    @Transactional(readOnly = true)
    public List<UrlResponse> list() {
        return urlRepository.findAll().stream()
                .sorted(Comparator.comparing(UrlMapping::getCreatedAt).reversed())
                .map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional
    public String recordClickAndGetDestination(String code, String referrer) {
        UrlMapping mapping = urlRepository.findByShortCode(code)
                .orElseThrow(() -> new NoSuchElementException("Short URL not found"));
        clickRepository.save(new ClickEvent(mapping, referrer));
        return mapping.getOriginalUrl();
    }

    @Transactional(readOnly = true)
    public Map<String, Object> analytics(String code) {
        UrlMapping mapping = urlRepository.findByShortCode(code)
                .orElseThrow(() -> new NoSuchElementException("Short URL not found"));
        var events = clickRepository.findTop20ByUrlMappingIdOrderByClickedAtDesc(mapping.getId());
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("shortCode", code);
        result.put("originalUrl", mapping.getOriginalUrl());
        result.put("shortUrl", baseUrl + "/" + code);
        result.put("totalClicks", clickRepository.countByUrlMappingId(mapping.getId()));
        result.put("recentClicks", events.stream().map(e -> Map.of(
                "clickedAt", e.getClickedAt().toString(),
                "referrer", e.getReferrer() == null ? "Direct / Unknown" : e.getReferrer()
        )).toList());
        return result;
    }
}
