package com.watchdog.server.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

/**
 * Server 端监控配置属性。
 */
@Data
@Component
@ConfigurationProperties(prefix = "watchdog.server")
public class WatchdogServerProperties {
    private long heartbeatTimeoutMs = 45000;
    private long probeIntervalMs = 30000;
    private long offlineCheckIntervalMs = 15000;
    private int defaultFailTimes = 3;
    private String corsOrigins = "*";
}
