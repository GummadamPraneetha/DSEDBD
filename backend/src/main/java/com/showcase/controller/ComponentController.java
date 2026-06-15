package com.showcase.controller;

import com.showcase.dto.ComponentDTO;
import com.showcase.service.ComponentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/components")
@RequiredArgsConstructor
public class ComponentController {

    private final ComponentService componentService;

    @GetMapping
    public ResponseEntity<Page<ComponentDTO>> getAllComponents(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String search) {

        Sort sort = sortDir.equalsIgnoreCase("asc") ?
                Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        PageRequest pageable = PageRequest.of(page, size, sort);

        Page<ComponentDTO> components;
        if (search != null && !search.isEmpty()) {
            components = componentService.searchComponents(search, pageable);
        } else if (categoryId != null) {
            components = componentService.getComponentsByCategory(categoryId, pageable);
        } else {
            components = componentService.getPublishedComponents(pageable);
        }

        return ResponseEntity.ok(components);
    }

    @GetMapping("/featured")
    public ResponseEntity<List<ComponentDTO>> getFeaturedComponents() {
        return ResponseEntity.ok(componentService.getFeaturedComponents());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ComponentDTO> getComponentById(@PathVariable Long id) {
        return ResponseEntity.ok(componentService.getComponentById(id));
    }

    @GetMapping("/slug/{slug}")
    public ResponseEntity<ComponentDTO> getComponentBySlug(@PathVariable String slug) {
        return ResponseEntity.ok(componentService.getComponentBySlug(slug));
    }

    @GetMapping("/my")
    public ResponseEntity<Page<ComponentDTO>> getMyComponents(
            Authentication authentication,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {

        // This is a simplified approach — in production you'd get author ID from the auth context
        Page<ComponentDTO> components = componentService.getAllComponents(PageRequest.of(page, size));
        return ResponseEntity.ok(components);
    }

    @PostMapping
    public ResponseEntity<ComponentDTO> createComponent(
            @Valid @RequestBody ComponentDTO dto,
            Authentication authentication) {
        ComponentDTO created = componentService.createComponent(dto, authentication.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ComponentDTO> updateComponent(
            @PathVariable Long id,
            @RequestBody ComponentDTO dto,
            Authentication authentication) {
        ComponentDTO updated = componentService.updateComponent(id, dto, authentication.getName());
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteComponent(@PathVariable Long id) {
        componentService.deleteComponent(id);
        return ResponseEntity.noContent().build();
    }
}
