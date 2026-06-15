package com.showcase.repository;

import com.showcase.model.ComponentEmbedding;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface EmbeddingRepository extends MongoRepository<ComponentEmbedding, String> {

    Optional<ComponentEmbedding> findByComponentId(Long componentId);

    void deleteByComponentId(Long componentId);
}
