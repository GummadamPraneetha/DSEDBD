package com.showcase.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ComponentDTO {

    private Long id;

    @NotBlank(message = "Component name is required")
    private String name;

    private String slug;
    private Long categoryId;
    private String categoryName;
    private Long authorId;
    private String authorName;
    private String framework;

    @NotBlank(message = "Code snippet is required")
    private String codeSnippet;

    private String previewHtml;
    private Map<String, Object> propsSchema;
    private List<String> tags;
    private String version;
    private String status;
    private Integer downloadCount;
    private Double averageRating;
    private Integer totalRatings;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // MongoDB description fields (optional, populated on detail view)
    private String description;
    private String usageGuide;
    private String apiReference;
    private List<Map<String, String>> examples;
}
