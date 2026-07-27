package com.watchdog.client;

import com.watchdog.client.collector.JvmCollector;
import com.watchdog.client.config.WatchdogClientConfig;
import com.watchdog.client.metric.WatchdogMeter;
import com.watchdog.client.report.HttpReporter;
import com.watchdog.common.enums.InstanceType;
import com.watchdog.common.enums.MonitorType;
import com.watchdog.common.protocol.MonitorPacket;
import com.watchdog.common.util.Jsons;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.net.InetAddress;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * Client monitor bootstrap. Starts heartbeat and JVM collectors.
 */
public class WatchdogMonitor implements AutoCloseable {

    private static final Logger log = LoggerFactory.getLogger(WatchdogMonitor.class);

    private final WatchdogClientConfig config;
    private final HttpReporter reporter;
    private final JvmCollector jvmCollector = new JvmCollector();
    private final WatchdogMeter meter;
    private final ScheduledExecutorService scheduler;
    private final AtomicBoolean started = new AtomicBoolean(false);

    public WatchdogMonitor(WatchdogClientConfig config) {
        this.config = enrich(config);
        this.reporter = new HttpReporter(config.getServerUrl());
        this.meter = new WatchdogMeter(this.config, reporter);
        this.scheduler = Executors.newSingleThreadScheduledExecutor(r -> {
            Thread t = new Thread(r, "watchdog-client");
            t.setDaemon(true);
            return t;
        });
    }

    public void start() {
        if (!config.isEnabled()) {
            log.info("Watchdog client disabled");
            return;
        }
        if (!started.compareAndSet(false, true)) {
            return;
        }
        if (config.getServerUrl() == null || config.getServerUrl().isBlank()) {
            log.warn("watchdog.server-url is empty, client not started");
            return;
        }
        scheduler.scheduleAtFixedRate(this::sendHeartbeat, 0, config.getHeartbeatIntervalMs(), TimeUnit.MILLISECONDS);
        scheduler.scheduleAtFixedRate(this::sendJvm, 1000, config.getJvmIntervalMs(), TimeUnit.MILLISECONDS);
        log.info("Watchdog client started: app={}, instance={}, server={}",
                config.getAppName(), config.getInstanceId(), config.getServerUrl());
    }

    public WatchdogMeter meter() {
        return meter;
    }

    private void sendHeartbeat() {
        try {
            reporter.report(base(MonitorType.HEARTBEAT).payload(Jsons.mapper().createObjectNode()).build());
        } catch (Exception e) {
            log.debug("heartbeat error: {}", e.getMessage());
        }
    }

    private void sendJvm() {
        try {
            reporter.report(base(MonitorType.JVM)
                    .payload(Jsons.mapper().valueToTree(jvmCollector.collect()))
                    .build());
        } catch (Exception e) {
            log.debug("jvm report error: {}", e.getMessage());
        }
    }

    private MonitorPacket.MonitorPacketBuilder base(MonitorType type) {
        return MonitorPacket.builder()
                .instanceId(config.getInstanceId())
                .appName(config.getAppName())
                .instanceType(InstanceType.APP)
                .type(type)
                .timestamp(System.currentTimeMillis())
                .ip(config.getIp())
                .hostname(config.getHostname());
    }

    private WatchdogClientConfig enrich(WatchdogClientConfig cfg) {
        try {
            InetAddress local = InetAddress.getLocalHost();
            if (cfg.getHostname() == null) {
                cfg.setHostname(local.getHostName());
            }
            if (cfg.getIp() == null) {
                cfg.setIp(local.getHostAddress());
            }
        } catch (Exception ignored) {
            // ignore
        }
        if (cfg.getInstanceId() == null || cfg.getInstanceId().isBlank()) {
            cfg.setInstanceId((cfg.getAppName() == null ? "app" : cfg.getAppName())
                    + "-" + (cfg.getHostname() == null ? "unknown" : cfg.getHostname()));
        }
        if (cfg.getAppName() == null || cfg.getAppName().isBlank()) {
            cfg.setAppName("unknown-app");
        }
        return cfg;
    }

    @Override
    public void close() {
        started.set(false);
        scheduler.shutdownNow();
    }
}
