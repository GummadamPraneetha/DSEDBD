package com.showcase.service;

import com.showcase.dto.ComponentDTO;
import com.showcase.exception.ResourceNotFoundException;
import com.showcase.model.Category;
import com.showcase.model.Component;
import com.showcase.model.ComponentDescription;
import com.showcase.model.User;
import com.showcase.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ComponentService {

    private final ComponentRepository componentRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final DescriptionRepository descriptionRepository;
    private final RatingRepository ratingRepository;

    public Page<ComponentDTO> getAllComponents(Pageable pageable) {
        return componentRepository.findAll(pageable).map(this::toDTO);
    }

    public Page<ComponentDTO> getPublishedComponents(Pageable pageable) {
        return componentRepository.findByStatus(Component.Status.PUBLISHED, pageable)
                .map(this::toDTO);
    }

    public Page<ComponentDTO> getComponentsByCategory(Long categoryId, Pageable pageable) {
        return componentRepository.findByCategoryId(categoryId, pageable).map(this::toDTO);
    }

    public Page<ComponentDTO> getComponentsByAuthor(Long authorId, Pageable pageable) {
        return componentRepository.findByAuthorId(authorId, pageable).map(this::toDTO);
    }

    public Page<ComponentDTO> searchComponents(String query, Pageable pageable) {
        return componentRepository.searchByNameOrFramework(query, pageable).map(this::toDTO);
    }

    public ComponentDTO getComponentById(Long id) {
        Component component = componentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Component", "id", id));
        return toDetailDTO(component);
    }

    public ComponentDTO getComponentBySlug(String slug) {
        Component component = componentRepository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Component", "slug", slug));
        return toDetailDTO(component);
    }

    public List<ComponentDTO> getFeaturedComponents() {
        return componentRepository.findTop10ByStatusOrderByDownloadCountDesc(
                Component.Status.PUBLISHED)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public ComponentDTO createComponent(ComponentDTO dto, String username) {
        User author = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User", "username", username));

        Component component = Component.builder()
                .name(dto.getName())
                .framework(dto.getFramework() != null ? dto.getFramework() : "React")
                .codeSnippet(dto.getCodeSnippet())
                .previewHtml(dto.getPreviewHtml())
                .propsSchema(dto.getPropsSchema())
                .tags(dto.getTags() != null ? dto.getTags().toArray(new String[0]) : new String[0])
                .version(dto.getVersion() != null ? dto.getVersion() : "1.0.0")
                .status(Component.Status.PUBLISHED)
                .downloadCount(0)
                .author(author)
                .build();

        if (dto.getCategoryId() != null) {
            Category category = categoryRepository.findById(dto.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category", "id", dto.getCategoryId()));
            component.setCategory(category);
        }

        componentRepository.save(component);

        // Create MongoDB description if provided
        if (dto.getDescription() != null || dto.getUsageGuide() != null) {
            ComponentDescription desc = ComponentDescription.builder()
                    .componentId(component.getId())
                    .title(component.getName())
                    .description(dto.getDescription())
                    .usageGuide(dto.getUsageGuide())
                    .apiReference(dto.getApiReference())
                    .keywords(dto.getTags())
                    .build();
            descriptionRepository.save(desc);
        }

        return toDTO(component);
    }

    @Transactional
    public ComponentDTO updateComponent(Long id, ComponentDTO dto, String username) {
        Component component = componentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Component", "id", id));

        // Check ownership (CONTRIBUTOR can only edit own components)
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User", "username", username));
        if (user.getRole() == User.Role.CONTRIBUTOR &&
                !component.getAuthor().getId().equals(user.getId())) {
            throw new org.springframework.security.access.AccessDeniedException(
                    "You can only edit your own components");
        }

        if (dto.getName() != null) component.setName(dto.getName());
        if (dto.getCodeSnippet() != null) component.setCodeSnippet(dto.getCodeSnippet());
        if (dto.getPreviewHtml() != null) component.setPreviewHtml(dto.getPreviewHtml());
        if (dto.getPropsSchema() != null) component.setPropsSchema(dto.getPropsSchema());
        if (dto.getFramework() != null) component.setFramework(dto.getFramework());
        if (dto.getVersion() != null) component.setVersion(dto.getVersion());
        if (dto.getTags() != null) component.setTags(dto.getTags().toArray(new String[0]));
        if (dto.getStatus() != null) {
            component.setStatus(Component.Status.valueOf(dto.getStatus().toUpperCase()));
        }
        if (dto.getCategoryId() != null) {
            Category category = categoryRepository.findById(dto.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category", "id", dto.getCategoryId()));
            component.setCategory(category);
        }

        componentRepository.save(component);

        // Update MongoDB description
        if (dto.getDescription() != null || dto.getUsageGuide() != null) {
            ComponentDescription desc = descriptionRepository.findByComponentId(id)
                    .orElse(ComponentDescription.builder().componentId(id).build());
            if (dto.getDescription() != null) desc.setDescription(dto.getDescription());
            if (dto.getUsageGuide() != null) desc.setUsageGuide(dto.getUsageGuide());
            if (dto.getApiReference() != null) desc.setApiReference(dto.getApiReference());
            desc.setTitle(component.getName());
            descriptionRepository.save(desc);
        }

        return toDTO(component);
    }

    @Transactional
    public void deleteComponent(Long id) {
        if (!componentRepository.existsById(id)) {
            throw new ResourceNotFoundException("Component", "id", id);
        }
        descriptionRepository.deleteByComponentId(id);
        componentRepository.deleteById(id);
    }

    private ComponentDTO toDTO(Component component) {
        Double avgRating = ratingRepository.getAverageRating(component.getId());
        Integer totalRatings = ratingRepository.getTotalRatings(component.getId());

        return ComponentDTO.builder()
                .id(component.getId())
                .name(component.getName())
                .slug(component.getSlug())
                .categoryId(component.getCategory() != null ? component.getCategory().getId() : null)
                .categoryName(component.getCategory() != null ? component.getCategory().getName() : null)
                .authorId(component.getAuthor() != null ? component.getAuthor().getId() : null)
                .authorName(component.getAuthor() != null ? component.getAuthor().getUsername() : null)
                .framework(component.getFramework())
                .codeSnippet(component.getCodeSnippet())
                .previewHtml(component.getPreviewHtml())
                .propsSchema(component.getPropsSchema())
                .tags(component.getTags() != null ? Arrays.asList(component.getTags()) : List.of())
                .version(component.getVersion())
                .status(component.getStatus().name())
                .downloadCount(component.getDownloadCount())
                .averageRating(avgRating)
                .totalRatings(totalRatings)
                .createdAt(component.getCreatedAt())
                .updatedAt(component.getUpdatedAt())
                .build();
    }

    private ComponentDTO toDetailDTO(Component component) {
        ComponentDTO dto = toDTO(component);

        // Enrich with MongoDB description
        descriptionRepository.findByComponentId(component.getId()).ifPresent(desc -> {
            dto.setDescription(desc.getDescription());
            dto.setUsageGuide(desc.getUsageGuide());
            dto.setApiReference(desc.getApiReference());
            if (desc.getExamples() != null) {
                dto.setExamples(desc.getExamples().stream()
                        .map(ex -> {
                            Map<String, String> map = new HashMap<>();
                            map.put("title", ex.getTitle());
                            map.put("code", ex.getCode());
                            return map;
                        })
                        .collect(Collectors.toList()));
            }
        });

        return dto;
    }
}
