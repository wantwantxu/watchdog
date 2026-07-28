package com.watchdog.server.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.watchdog.common.enums.OnlineStatus;
import com.watchdog.server.config.WatchdogServerProperties;
import com.watchdog.server.entity.WdAlertRecord;
import com.watchdog.server.entity.WdInstance;
import com.watchdog.server.entity.WdProbeTarget;
import com.watchdog.server.mapper.WdAlertRecordMapper;
import com.watchdog.server.mapper.WdInstanceMapper;
import com.watchdog.server.mapper.WdJvmMetricMapper;
import com.watchdog.server.mapper.WdProbeTargetMapper;
import com.watchdog.server.mapper.WdServerMetricMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 仪表盘概览与实例查询。
 */
@Service
@RequiredArgsConstructor
public class DashboardService {

    private final WdInstanceMapper instanceMapper;
    private final WdProbeTargetMapper probeTargetMapper;
    private final WdAlertRecordMapper alertRecordMapper;
    private final WdServerMetricMapper serverMetricMapper;
    private final WdJvmMetricMapper jvmMetricMapper;
    private final WatchdogServerProperties properties;

    public Map<String, Object> overview() {
        long appOnline = instanceMapper.selectCount(new LambdaQueryWrapper<WdInstance>()
                .eq(WdInstance::getInstanceType, "APP")
                .eq(WdInstance::getStatus, OnlineStatus.ONLINE.name()));
        long appTotal = instanceMapper.selectCount(new LambdaQueryWrapper<WdInstance>()
                .eq(WdInstance::getInstanceType, "APP"));
        long agentOnline = instanceMapper.selectCount(new LambdaQueryWrapper<WdInstance>()
                .eq(WdInstance::getInstanceType, "AGENT")
                .eq(WdInstance::getStatus, OnlineStatus.ONLINE.name()));
        long agentTotal = instanceMapper.selectCount(new LambdaQueryWrapper<WdInstance>()
                .eq(WdInstance::getInstanceType, "AGENT"));
        long targetTotal = probeTargetMapper.selectCount(new LambdaQueryWrapper<WdProbeTarget>()
                .eq(WdProbeTarget::getEnabled, 1));
        long targetUnhealthy = probeTargetMapper.selectCount(new LambdaQueryWrapper<WdProbeTarget>()
                .eq(WdProbeTarget::getEnabled, 1)
                .eq(WdProbeTarget::getLastHealthy, 0));
        LocalDateTime since = LocalDateTime.now().minusHours(24);
        long alerts24h = alertRecordMapper.selectCount(new LambdaQueryWrapper<WdAlertRecord>()
                .ge(WdAlertRecord::getFiredAt, since));
        long firing = alertRecordMapper.selectCount(new LambdaQueryWrapper<WdAlertRecord>()
                .eq(WdAlertRecord::getStatus, "FIRING"));

        Map<String, Object> map = new HashMap<>();
        map.put("appOnline", appOnline);
        map.put("appTotal", appTotal);
        map.put("agentOnline", agentOnline);
        map.put("agentTotal", agentTotal);
        map.put("targetTotal", targetTotal);
        map.put("targetUnhealthy", targetUnhealthy);
        map.put("alerts24h", alerts24h);
        map.put("firingAlerts", firing);
        map.put("heartbeatTimeoutMs", properties.getHeartbeatTimeoutMs());
        return map;
    }

    public List<WdInstance> listInstances(String type) {
        LambdaQueryWrapper<WdInstance> q = new LambdaQueryWrapper<WdInstance>()
                .orderByDesc(WdInstance::getLastHeartbeat);
        if (type != null && !type.isBlank()) {
            q.eq(WdInstance::getInstanceType, type);
        }
        return instanceMapper.selectList(q);
    }

    public List<WdProbeTarget> listTargets(String type) {
        LambdaQueryWrapper<WdProbeTarget> q = new LambdaQueryWrapper<WdProbeTarget>()
                .orderByDesc(WdProbeTarget::getUpdatedAt);
        if (type != null && !type.isBlank()) {
            q.eq(WdProbeTarget::getType, type);
        }
        return probeTargetMapper.selectList(q);
    }

    public List<WdAlertRecord> listAlerts(String status, int limit) {
        LambdaQueryWrapper<WdAlertRecord> q = new LambdaQueryWrapper<WdAlertRecord>()
                .orderByDesc(WdAlertRecord::getFiredAt)
                .last("LIMIT " + Math.max(1, Math.min(limit, 500)));
        if (status != null && !status.isBlank()) {
            q.eq(WdAlertRecord::getStatus, status);
        }
        return alertRecordMapper.selectList(q);
    }
}
