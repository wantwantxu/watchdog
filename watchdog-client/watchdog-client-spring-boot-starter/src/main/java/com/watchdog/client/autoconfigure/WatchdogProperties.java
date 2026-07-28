package com.watchdog.client.autoconfigure;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Spring Boot Client 配置属性（watchdog.*）。
 */
@Data
@ConfigurationProperties(prefix = "watchdog")
public class WatchdogProperties {
    private boolean enabled = true;
    private String serverUrl;
    private String appName;
    private String instanceId;
    private long heartbeatIntervalMs = 15000;
    private long jvmIntervalMs = 30000;
}
