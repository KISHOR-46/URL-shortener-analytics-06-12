package com.training.urlshortener.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "click_events")
public class ClickEvent {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "url_mapping_id")
    private UrlMapping urlMapping;

    @Column(nullable = false)
    private LocalDateTime clickedAt;

    private String referrer;

    public ClickEvent() {}
    public ClickEvent(UrlMapping urlMapping, String referrer) {
        this.urlMapping = urlMapping;
        this.referrer = referrer;
        this.clickedAt = LocalDateTime.now();
    }
    public Long getId() { return id; }
    public UrlMapping getUrlMapping() { return urlMapping; }
    public LocalDateTime getClickedAt() { return clickedAt; }
    public String getReferrer() { return referrer; }
}
