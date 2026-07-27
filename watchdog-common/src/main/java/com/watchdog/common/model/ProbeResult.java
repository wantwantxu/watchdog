package com.watchdog.common.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Generic probe / check result.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProbeResult {
    private String targetId;
    private String targetName;
    private String type;
    private boolean healthy;
    private Long latencyMs;
    private String message;
    private Double value;
    @Builder.Default
    private Map<String, Object> metrics = new LinkedHashMap<>();
    private Long timestamp;

    public ProbeResult putMetric(String key, Object value) {
        if (metrics == null) {
            metrics = new LinkedHashMap<>();
        }
        metrics.put(key, value);
        return this;
    }
}
