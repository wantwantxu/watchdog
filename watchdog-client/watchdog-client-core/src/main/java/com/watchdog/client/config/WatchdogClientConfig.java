package com.watchdog.client.config;

import lombok.Builder;
import lombok.Data;

/**
 * Client 监控运行时配置。
 */
@Data
@Builder
public class WatchdogClientConfig {
    private boolean enabled;
    private String serverUrl;
    private String appName;
    private String instanceId;
    @Builder.Default
    private long heartbeatIntervalMs = 15000;
    @Builder.Default
    private long jvmIntervalMs = 30000;
    private String ip;
    private String hostname;
}
