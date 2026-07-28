package com.watchdog.server.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.fasterxml.jackson.databind.JsonNode;
import com.watchdog.common.enums.InstanceType;
import com.watchdog.common.enums.MonitorType;
import com.watchdog.common.enums.OnlineStatus;
import com.watchdog.common.model.JvmMetric;
import com.watchdog.common.model.ProbeResult;
import com.watchdog.common.model.ServerMetric;
import com.watchdog.common.protocol.MonitorPacket;
import com.watchdog.common.util.Jsons;
import com.watchdog.server.entity.WdInstance;
import com.watchdog.server.entity.WdJvmMetric;
import com.watchdog.server.entity.WdProbeResult;
import com.watchdog.server.entity.WdProbeTarget;
import com.watchdog.server.entity.WdServerMetric;
import com.watchdog.server.mapper.WdInstanceMapper;
import com.watchdog.server.mapper.WdJvmMetricMapper;
import com.watchdog.server.mapper.WdProbeResultMapper;
import com.watchdog.server.mapper.WdProbeTargetMapper;
import com.watchdog.server.mapper.WdServerMetricMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;

/**
 * 监控数据包入库与实例状态更新。
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ReportService {

    private final WdInstanceMapper instanceMapper;
    private final WdServerMetricMapper serverMetricMapper;
    private final WdJvmMetricMapper jvmMetricMapper;
    private final WdProbeTargetMapper probeTargetMapper;
    private final WdProbeResultMapper probeResultMapper;
    private final AlertService alertService;

    @Transactional
    public void ingest(MonitorPacket packet) {
        if (packet.getInstanceId() == null || packet.getType() == null) {
            throw new IllegalArgumentException("instanceId and type are required");
        }
        LocalDateTime now = LocalDateTime.now();
        upsertInstance(packet, now);

        MonitorType type = packet.getType();
        if (type == MonitorType.HEARTBEAT) {
            // instance heartbeat already updated
        } else if (type == MonitorType.JVM) {
            saveJvm(packet, now);
        } else if (type == MonitorType.SERVER) {
            saveServer(packet, now);
        } else if (type == MonitorType.NGINX
                || type == MonitorType.REDIS
                || type == MonitorType.DATABASE
                || type == MonitorType.MQTT
                || type == MonitorType.BUSINESS
                || type == MonitorType.HTTP
                || type == MonitorType.TCP) {
            saveProbe(packet, now);
        } else {
            log.warn("Unhandled monitor type: {}", type);
        }
    }

    private void upsertInstance(MonitorPacket packet, LocalDateTime now) {
        WdInstance existing = instanceMapper.selectOne(new LambdaQueryWrapper<WdInstance>()
                .eq(WdInstance::getInstanceId, packet.getInstanceId()));
        boolean wasOffline = existing != null && OnlineStatus.OFFLINE.name().equals(existing.getStatus());
        if (existing == null) {
            WdInstance inst = new WdInstance();
            inst.setInstanceId(packet.getInstanceId());
            inst.setAppName(packet.getAppName() == null ? packet.getInstanceId() : packet.getAppName());
            inst.setInstanceType(packet.getInstanceType() == null
                    ? InstanceType.APP.name()
                    : packet.getInstanceType().name());
            inst.setIp(packet.getIp());
            inst.setHostname(packet.getHostname());
            inst.setStatus(OnlineStatus.ONLINE.name());
            inst.setLastHeartbeat(now);
            inst.setCreatedAt(now);
            inst.setUpdatedAt(now);
            instanceMapper.insert(inst);
        } else {
            existing.setAppName(packet.getAppName() == null ? existing.getAppName() : packet.getAppName());
            if (packet.getIp() != null) {
                existing.setIp(packet.getIp());
            }
            if (packet.getHostname() != null) {
                existing.setHostname(packet.getHostname());
            }
            if (packet.getInstanceType() != null) {
                existing.setInstanceType(packet.getInstanceType().name());
            }
            existing.setStatus(OnlineStatus.ONLINE.name());
            existing.setLastHeartbeat(now);
            existing.setUpdatedAt(now);
            instanceMapper.updateById(existing);
            if (wasOffline) {
                alertService.resolveInstanceOffline(existing.getInstanceId(), existing.getAppName());
            }
        }
    }

    private void saveJvm(MonitorPacket packet, LocalDateTime now) {
        JvmMetric metric = Jsons.convert(packet.getPayload(), JvmMetric.class);
        WdJvmMetric row = new WdJvmMetric();
        row.setInstanceId(packet.getInstanceId());
        row.setHeapUsage(metric.getHeapUsagePercent());
        row.setThreadCount(metric.getThreadCount());
        row.setMetricJson(Jsons.toJson(metric));
        row.setCollectedAt(toLocal(packet.getTimestamp(), now));
        jvmMetricMapper.insert(row);
    }

    private void saveServer(MonitorPacket packet, LocalDateTime now) {
        ServerMetric metric = Jsons.convert(packet.getPayload(), ServerMetric.class);
        WdServerMetric row = new WdServerMetric();
        row.setInstanceId(packet.getInstanceId());
        row.setCpuUsage(metric.getCpuUsagePercent());
        row.setMemoryUsage(metric.getMemoryUsagePercent());
        row.setLoad1(metric.getLoad1());
        row.setMetricJson(Jsons.toJson(metric));
        row.setCollectedAt(toLocal(packet.getTimestamp(), now));
        serverMetricMapper.insert(row);
    }

    private void saveProbe(MonitorPacket packet, LocalDateTime now) {
        ProbeResult result = Jsons.convert(packet.getPayload(), ProbeResult.class);
        String targetKey = result.getTargetId() != null ? result.getTargetId() : result.getTargetName();
        if (targetKey == null) {
            targetKey = packet.getInstanceId() + ":" + packet.getType().name();
        }
        LocalDateTime checkedAt = toLocal(result.getTimestamp() != null ? result.getTimestamp() : packet.getTimestamp(), now);

        WdProbeResult history = new WdProbeResult();
        history.setTargetKey(targetKey);
        history.setHealthy(result.isHealthy() ? 1 : 0);
        history.setLatencyMs(result.getLatencyMs());
        history.setValueNum(result.getValue());
        history.setMessage(result.getMessage());
        history.setMetricsJson(result.getMetrics() == null ? null : Jsons.toJson(result.getMetrics()));
        history.setCheckedAt(checkedAt);
        probeResultMapper.insert(history);

        WdProbeTarget target = probeTargetMapper.selectOne(new LambdaQueryWrapper<WdProbeTarget>()
                .eq(WdProbeTarget::getTargetKey, targetKey));
        if (target == null) {
            target = new WdProbeTarget();
            target.setTargetKey(targetKey);
            target.setName(result.getTargetName() == null ? targetKey : result.getTargetName());
            target.setType(packet.getType().name());
            target.setProbeSource("AGENT");
            target.setAgentId(packet.getInstanceId());
            target.setEnabled(1);
            target.setTimeoutMs(5000);
            target.setConsecutiveFail(0);
            target.setCreatedAt(now);
            target.setUpdatedAt(now);
            applyProbeState(target, result, now);
            probeTargetMapper.insert(target);
        } else {
            applyProbeState(target, result, now);
            target.setUpdatedAt(now);
            probeTargetMapper.updateById(target);
        }
        alertService.onProbeResult(target, result);
    }

    public void applyProbeState(WdProbeTarget target, ProbeResult result, LocalDateTime now) {
        target.setLastHealthy(result.isHealthy() ? 1 : 0);
        target.setLastMessage(result.getMessage());
        target.setLastLatencyMs(result.getLatencyMs());
        target.setLastValue(result.getValue());
        target.setLastCheckAt(now);
        if (result.isHealthy()) {
            target.setConsecutiveFail(0);
        } else {
            int fails = target.getConsecutiveFail() == null ? 0 : target.getConsecutiveFail();
            target.setConsecutiveFail(fails + 1);
        }
    }

    private LocalDateTime toLocal(Long epochMs, LocalDateTime fallback) {
        if (epochMs == null) {
            return fallback;
        }
        return LocalDateTime.ofInstant(Instant.ofEpochMilli(epochMs), ZoneId.systemDefault());
    }

    public JsonNode asNode(Object value) {
        return Jsons.mapper().valueToTree(value);
    }
}
