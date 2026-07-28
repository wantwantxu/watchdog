package com.watchdog.agent.job;

import com.watchdog.agent.collector.ServerCollector;
import com.watchdog.agent.config.AgentProperties;
import com.watchdog.client.report.HttpReporter;
import com.watchdog.common.enums.InstanceType;
import com.watchdog.common.enums.MonitorType;
import com.watchdog.common.model.ProbeResult;
import com.watchdog.common.model.ProbeTargetDef;
import com.watchdog.common.probe.ProbeRegistry;
import com.watchdog.common.protocol.MonitorPacket;
import com.watchdog.common.util.Jsons;
import javax.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.net.InetAddress;
import java.util.UUID;

/**
 * Agent 定时采集、探测与心跳上报任务。
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class AgentJobs {

    private final AgentProperties properties;
    private final ServerCollector serverCollector = new ServerCollector();
    private final ProbeRegistry probeRegistry = new ProbeRegistry();
    private HttpReporter reporter;
    private String ip;
    private String hostname;

    @PostConstruct
    public void init() {
        if (properties.getAgentId() == null || properties.getAgentId().isBlank()) {
            properties.setAgentId("agent-" + UUID.randomUUID().toString().substring(0, 8));
        }
        reporter = new HttpReporter(properties.getServerUrl());
        try {
            InetAddress local = InetAddress.getLocalHost();
            hostname = local.getHostName();
            ip = local.getHostAddress();
        } catch (Exception e) {
            hostname = "unknown";
            ip = "127.0.0.1";
        }
        log.info("Watchdog agent ready: id={}, server={}", properties.getAgentId(), properties.getServerUrl());
    }

    @Scheduled(fixedDelayString = "${watchdog.heartbeat-interval-ms:15000}")
    public void heartbeat() {
        report(MonitorType.HEARTBEAT, Jsons.mapper().createObjectNode());
    }

    @Scheduled(fixedDelayString = "${watchdog.server-collect-interval-ms:30000}")
    public void collectServer() {
        try {
            report(MonitorType.SERVER, Jsons.mapper().valueToTree(serverCollector.collect()));
        } catch (Exception e) {
            log.warn("Server collect failed: {}", e.getMessage());
        }
    }

    @Scheduled(fixedDelayString = "${watchdog.probe-interval-ms:30000}")
    public void runLocalProbes() {
        if (properties.getProbes() == null || properties.getProbes().isEmpty()) {
            return;
        }
        for (ProbeTargetDef def : properties.getProbes()) {
            if (Boolean.FALSE.equals(def.getEnabled())) {
                continue;
            }
            try {
                if (def.getId() == null || def.getId().isBlank()) {
                    def.setId(properties.getAgentId() + ":" + def.getName());
                }
                ProbeResult result = probeRegistry.probe(def);
                MonitorType type;
                try {
                    type = MonitorType.valueOf(def.getType().toUpperCase());
                } catch (Exception ex) {
                    type = MonitorType.HTTP;
                }
                report(type, Jsons.mapper().valueToTree(result));
            } catch (Exception e) {
                log.warn("Local probe {} failed: {}", def.getName(), e.getMessage());
            }
        }
    }

    private void report(MonitorType type, com.fasterxml.jackson.databind.JsonNode payload) {
        reporter.report(MonitorPacket.builder()
                .instanceId(properties.getAgentId())
                .appName(properties.getAgentName())
                .instanceType(InstanceType.AGENT)
                .type(type)
                .timestamp(System.currentTimeMillis())
                .ip(ip)
                .hostname(hostname)
                .payload(payload)
                .build());
    }
}
