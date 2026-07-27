package com.watchdog.common.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * JVM metrics collected by client SDK.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JvmMetric {
    private String javaVersion;
    private String jvmName;
    private Long heapUsedBytes;
    private Long heapMaxBytes;
    private Double heapUsagePercent;
    private Long nonHeapUsedBytes;
    private Long nonHeapMaxBytes;
    private Integer threadCount;
    private Integer peakThreadCount;
    private Integer daemonThreadCount;
    private Long loadedClassCount;
    private Long unloadClassCount;
    private Long gcCount;
    private Long gcTimeMs;
    private Long uptimeMs;
}
