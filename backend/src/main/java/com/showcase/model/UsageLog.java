package com.showcase.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import java.time.LocalDateTime;
import java.util.Map;

@Document(collection = "usage_logs")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UsageLog {

    @Id
    private String id;

    @Indexed
    @Field("component_id")
    private Long componentId;

    @Indexed
    @Field("user_id")
    private Long userId;

    @Indexed
    private String action;  // VIEW, PREVIEW, COPY_CODE, DOWNLOAD

    private Map<String, Object> metadata;

    @Indexed
    private LocalDateTime timestamp;
}
