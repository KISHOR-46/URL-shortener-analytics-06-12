package com.training.urlshortener.repository;

import com.training.urlshortener.model.ClickEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ClickEventRepository extends JpaRepository<ClickEvent, Long> {
    long countByUrlMappingId(Long mappingId);
    List<ClickEvent> findTop20ByUrlMappingIdOrderByClickedAtDesc(Long mappingId);
}
