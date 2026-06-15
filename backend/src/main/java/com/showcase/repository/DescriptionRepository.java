package com.showcase.repository;

import com.showcase.model.ComponentDescription;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface DescriptionRepository extends MongoRepository<ComponentDescription, String> {

    Optional<ComponentDescription> findByComponentId(Long componentId);

    void deleteByComponentId(Long componentId);
}
