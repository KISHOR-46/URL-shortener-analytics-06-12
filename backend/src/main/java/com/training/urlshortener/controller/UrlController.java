package com.training.urlshortener.controller;

import com.training.urlshortener.dto.CreateUrlRequest;
import com.training.urlshortener.dto.UrlResponse;
import com.training.urlshortener.service.UrlShortenerService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.view.RedirectView;

import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

@RestController
public class UrlController {
    private final UrlShortenerService service;
    public UrlController(UrlShortenerService service) { this.service = service; }

    @PostMapping("/api/urls")
    public UrlResponse create(@Valid @RequestBody CreateUrlRequest request) {
        return service.create(request.getOriginalUrl());
    }

    @GetMapping("/api/urls")
    public List<UrlResponse> list() { return service.list(); }

    @GetMapping("/api/urls/{shortCode}/analytics")
    public Map<String, Object> analytics(@PathVariable String shortCode) {
        return service.analytics(shortCode);
    }

    @GetMapping("/{shortCode:[a-zA-Z0-9]{7}}")
    public RedirectView redirect(@PathVariable String shortCode, HttpServletRequest request) {
        String destination = service.recordClickAndGetDestination(shortCode, request.getHeader(HttpHeaders.REFERER));
        RedirectView view = new RedirectView(destination);
        view.setStatusCode(org.springframework.http.HttpStatus.FOUND);
        return view;
    }

    @ExceptionHandler({IllegalArgumentException.class})
    public ResponseEntity<Map<String, String>> badRequest(Exception ex) {
        return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
    }

    @ExceptionHandler({NoSuchElementException.class})
    public ResponseEntity<Map<String, String>> notFound(Exception ex) {
        return ResponseEntity.status(404).body(Map.of("error", ex.getMessage()));
    }
}
