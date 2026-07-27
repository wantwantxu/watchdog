package com.watchdog.client.metric;

import com.watchdog.common.enums.InstanceType;
import com.watchdog.common.enums.MonitorType;
import com.watchdog.common.model.BusinessMetric;
import com.watchdog.common.protocol.MonitorPacket;
import com.watchdog.common.util.Jsons;
import com.watchdog.client.config.WatchdogClientConfig;
import com.watchdog.client.report.HttpReporter;

import java.util.Map;

/**
 * Optional business metric reporter. Not required for non-intrusive mode.
 */
public class WatchdogMeter {

    private final WatchdogClientConfig config;
    private final HttpReporter reporter;

    public WatchdogMeter(WatchdogClientConfig config, HttpReporter reporter) {
        this.config = config;
        this.reporter = reporter;
    }

    public void gauge(String name, double value) {
        gauge(name, value, null, null);
    }

    public void gauge(String name, double value, String unit, Map<String, Object> tags) {
        BusinessMetric metric = BusinessMetric.builder()
                .name(name)
                .value(value)
                .unit(unit)
                .tags(tags)
                .build();
        reporter.report(MonitorPacket.builder()
                .instanceId(config.getInstanceId())
                .appName(config.getAppName())
                .instanceType(InstanceType.APP)
                .type(MonitorType.BUSINESS)
                .timestamp(System.currentTimeMillis())
                .ip(config.getIp())
                .hostname(config.getHostname())
                .payload(Jsons.mapper().valueToTree(metric))
                .build());
    }
}
