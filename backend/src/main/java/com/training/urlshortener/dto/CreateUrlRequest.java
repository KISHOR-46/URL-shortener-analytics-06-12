package com.training.urlshortener.dto;

import jakarta.validation.constraints.NotBlank;

public class CreateUrlRequest {
    @NotBlank(message = "Original URL is required")
    private String originalUrl;
    public String getOriginalUrl() { return originalUrl; }
    public void setOriginalUrl(String originalUrl) { this.originalUrl = originalUrl; }
}
