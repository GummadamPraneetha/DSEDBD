package com.showcase.service;

import com.showcase.model.UsageLog;
import com.showcase.repository.UsageLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class UsageLogService {

    private final UsageLogRepository usageLogRepository;

    public void logAction(Long componentId, Long userId, String action, Map<String, Object> metadata) {
        UsageLog log = UsageLog.builder()
                .componentId(componentId)
                .userId(userId)
                .action(action)
                .metadata(metadata)
                .timestamp(LocalDateTime.now())
                .build();
        usageLogRepository.save(log);
    }

    public List<UsageLog> getLogsByComponent(Long componentId) {
        return usageLogRepository.findByComponentId(componentId);
    }

    public List<UsageLog> getLogsByUser(Long userId) {
        return usageLogRepository.findByUserId(userId);
    }

    public Long getViewCount(Long componentId) {
        return usageLogRepository.countByComponentIdAndAction(componentId, "VIEW");
    }

    public Long getTotalInteractions(Long componentId) {
        return usageLogRepository.countByComponentId(componentId);
    }
}
