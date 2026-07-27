package com.watchdog.common.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Host / server metrics collected by agent.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ServerMetric {
    private String osName;
    private String osArch;
    private Integer cpuCores;
    private Double cpuUsagePercent;
    private Double load1;
    private Double load5;
    private Double load15;
    private Long memoryTotalBytes;
    private Long memoryUsedBytes;
    private Double memoryUsagePercent;
    private Long swapTotalBytes;
    private Long swapUsedBytes;
    @Builder.Default
    private List<DiskMetric> disks = new ArrayList<>();
    @Builder.Default
    private List<NetworkMetric> networks = new ArrayList<>();
    @Builder.Default
    private Map<String, Object> extra = new LinkedHashMap<>();

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DiskMetric {
        private String name;
        private String mount;
        private Long totalBytes;
        private Long usedBytes;
        private Double usagePercent;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class NetworkMetric {
        private String name;
        private String mac;
        private String ipv4;
        private Long bytesRecv;
        private Long bytesSent;
    }
}
