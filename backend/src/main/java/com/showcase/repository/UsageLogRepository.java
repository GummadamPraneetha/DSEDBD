package com.showcase.repository;

import com.showcase.model.UsageLog;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UsageLogRepository extends MongoRepository<UsageLog, String> {

    List<UsageLog> findByComponentId(Long componentId);

    List<UsageLog> findByUserId(Long userId);

    List<UsageLog> findByAction(String action);

    Long countByComponentId(Long componentId);

    Long countByComponentIdAndAction(Long componentId, String action);
}
