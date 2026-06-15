package com.showcase.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import java.time.LocalDateTime;
import java.util.List;

@Document(collection = "component_embeddings")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ComponentEmbedding {

    @Id
    private String id;

    @Indexed(unique = true)
    @Field("component_id")
    private Long componentId;

    @Field("text_content")
    private String textContent;

    private List<Double> embedding;

    @Field("created_at")
    private LocalDateTime createdAt;
}
