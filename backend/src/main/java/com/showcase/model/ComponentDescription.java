package com.showcase.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import java.time.LocalDateTime;
import java.util.List;

@Document(collection = "component_descriptions")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ComponentDescription {

    @Id
    private String id;

    @Indexed(unique = true)
    @Field("component_id")
    private Long componentId;

    private String title;
    private String description;

    @Field("usage_guide")
    private String usageGuide;

    @Field("api_reference")
    private String apiReference;

    private List<Example> examples;
    private List<String> keywords;

    @Field("created_at")
    private LocalDateTime createdAt;

    @Field("updated_at")
    private LocalDateTime updatedAt;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class Example {
        private String title;
        private String code;
    }
}
