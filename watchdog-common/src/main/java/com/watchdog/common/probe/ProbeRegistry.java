package com.watchdog.common.probe;

import com.watchdog.common.enums.MonitorType;
import com.watchdog.common.model.ProbeResult;
import com.watchdog.common.model.ProbeTargetDef;

import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * Registry of probe executors.
 */
public class ProbeRegistry {

    private final Map<String, ProbeExecutor> executors = new HashMap<>();

    public ProbeRegistry() {
        register(new TcpProbeExecutor());
        register(new HttpProbeExecutor());
        register(new NginxProbeExecutor());
        register(new RedisProbeExecutor());
        register(new DatabaseProbeExecutor(false));
        register(new DatabaseProbeExecutor(true));
        register(new MqttProbeExecutor());
    }

    public void register(ProbeExecutor executor) {
        executors.put(executor.type().toUpperCase(Locale.ROOT), executor);
    }

    public ProbeResult probe(ProbeTargetDef target) {
        if (target.getType() == null) {
            return ProbeResult.builder()
                    .targetId(target.getId())
                    .targetName(target.getName())
                    .healthy(false)
                    .message("type required")
                    .timestamp(System.currentTimeMillis())
                    .build();
        }
        String type = target.getType().toUpperCase(Locale.ROOT);
        // BUSINESS HTTP mode
        if (MonitorType.BUSINESS.name().equals(type) && (target.getSql() == null || target.getSql().isBlank())
                && target.getHttpUrl() != null) {
            ProbeTargetDef httpTarget = ProbeTargetDef.builder()
                    .id(target.getId())
                    .name(target.getName())
                    .type(MonitorType.HTTP.name())
                    .httpUrl(target.getHttpUrl())
                    .timeoutMs(target.getTimeoutMs())
                    .build();
            ProbeResult httpResult = executors.get(MonitorType.HTTP.name()).probe(httpTarget);
            httpResult.setType(MonitorType.BUSINESS.name());
            return httpResult;
        }
        ProbeExecutor executor = executors.get(type);
        if (executor == null) {
            return ProbeResult.builder()
                    .targetId(target.getId())
                    .targetName(target.getName())
                    .type(type)
                    .healthy(false)
                    .message("unsupported type: " + type)
                    .timestamp(System.currentTimeMillis())
                    .build();
        }
        return executor.probe(target);
    }

    public List<String> supportedTypes() {
        return List.copyOf(executors.keySet());
    }
}
