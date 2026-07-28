package com.watchdog.agent.config;

import com.watchdog.common.model.ProbeTargetDef;
import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

/**
 * Agent 端配置属性。
 */
@Data
@Component
@ConfigurationProperties(prefix = "watchdog")
public class AgentProperties {
    private String serverUrl = "http://127.0.0.1:8080";
    private String agentId;
    private String agentName = "watchdog-agent";
    private long serverCollectIntervalMs = 30000;
    private long probeIntervalMs = 30000;
    private long heartbeatIntervalMs = 15000;
    private List<ProbeTargetDef> probes = new ArrayList<>();
}
