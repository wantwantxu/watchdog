package com.watchdog.client.autoconfigure;

import com.watchdog.client.WatchdogMonitor;
import com.watchdog.client.config.WatchdogClientConfig;
import com.watchdog.client.metric.WatchdogMeter;
import org.springframework.beans.factory.DisposableBean;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.env.Environment;

/**
 * Watchdog Client Spring Boot 自动配置。
 */
@Configuration
@EnableConfigurationProperties(WatchdogProperties.class)
@ConditionalOnProperty(prefix = "watchdog", name = "enabled", havingValue = "true", matchIfMissing = true)
public class WatchdogAutoConfiguration implements DisposableBean {

    private WatchdogMonitor monitor;

    @Bean
    @ConditionalOnMissingBean
    public WatchdogMonitor watchdogMonitor(WatchdogProperties properties, Environment env) {
        String appName = properties.getAppName();
        if (appName == null || appName.isBlank()) {
            appName = env.getProperty("spring.application.name", "spring-app");
        }
        WatchdogClientConfig config = WatchdogClientConfig.builder()
                .enabled(properties.isEnabled())
                .serverUrl(properties.getServerUrl())
                .appName(appName)
                .instanceId(properties.getInstanceId())
                .heartbeatIntervalMs(properties.getHeartbeatIntervalMs())
                .jvmIntervalMs(properties.getJvmIntervalMs())
                .build();
        this.monitor = new WatchdogMonitor(config);
        this.monitor.start();
        return this.monitor;
    }

    @Bean
    @ConditionalOnMissingBean
    public WatchdogMeter watchdogMeter(WatchdogMonitor monitor) {
        return monitor.meter();
    }

    @Override
    public void destroy() {
        if (monitor != null) {
            monitor.close();
        }
    }
}
