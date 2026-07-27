package com.watchdog.common.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Business metric / heartbeat payload.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BusinessMetric {
    private String name;
    private Double value;
    private String unit;
    private String message;
    @Builder.Default
    private Map<String, Object> tags = new LinkedHashMap<>();
}
