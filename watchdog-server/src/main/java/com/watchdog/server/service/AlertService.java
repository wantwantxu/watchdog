package com.watchdog.server.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.watchdog.common.enums.AlertLevel;
import com.watchdog.common.model.ProbeResult;
import com.watchdog.server.config.WatchdogServerProperties;
import com.watchdog.server.entity.WdAlertRecord;
import com.watchdog.server.entity.WdAlertRule;
import com.watchdog.server.entity.WdInstance;
import com.watchdog.server.entity.WdProbeTarget;
import com.watchdog.server.mapper.WdAlertRecordMapper;
import com.watchdog.server.mapper.WdAlertRuleMapper;
import com.watchdog.server.notify.NotifyDispatcher;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 告警判定、记录与通知触发。
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AlertService {

    private final WdAlertRuleMapper alertRuleMapper;
    private final WdAlertRecordMapper alertRecordMapper;
    private final NotifyDispatcher notifyDispatcher;
    private final WatchdogServerProperties properties;

    public void onProbeResult(WdProbeTarget target, ProbeResult result) {
        int failTimes = resolveFailTimes("TARGET", target.getTargetKey());
        if (!result.isHealthy() && target.getConsecutiveFail() != null
                && target.getConsecutiveFail() >= failTimes) {
            fireOrRefresh("TARGET", target.getTargetKey(), AlertLevel.ERROR.name(),
                    "Probe failed: " + target.getName(),
                    result.getMessage());
        } else if (result.isHealthy()) {
            resolve("TARGET", target.getTargetKey(),
                    "Probe recovered: " + target.getName(),
                    "target is healthy again");
        }
    }

    public void onInstanceOffline(WdInstance instance) {
        fireOrRefresh("INSTANCE", instance.getInstanceId(), AlertLevel.ERROR.name(),
                "Instance offline: " + instance.getAppName(),
                "instanceId=" + instance.getInstanceId());
    }

    public void resolveInstanceOffline(String instanceId, String appName) {
        resolve("INSTANCE", instanceId,
                "Instance recovered: " + appName,
                "instance is online again");
    }

    private int resolveFailTimes(String scopeType, String scopeKey) {
        List<WdAlertRule> rules = alertRuleMapper.selectList(new LambdaQueryWrapper<WdAlertRule>()
                .eq(WdAlertRule::getEnabled, 1)
                .eq(WdAlertRule::getScopeType, scopeType));
        for (WdAlertRule rule : rules) {
            if (rule.getScopeKey() == null || rule.getScopeKey().isBlank()
                    || rule.getScopeKey().equals(scopeKey)) {
                return rule.getFailTimes() == null ? properties.getDefaultFailTimes() : rule.getFailTimes();
            }
        }
        return properties.getDefaultFailTimes();
    }

    private void fireOrRefresh(String scopeType, String scopeKey, String level, String title, String content) {
        WdAlertRecord firing = alertRecordMapper.selectOne(new LambdaQueryWrapper<WdAlertRecord>()
                .eq(WdAlertRecord::getScopeType, scopeType)
                .eq(WdAlertRecord::getScopeKey, scopeKey)
                .eq(WdAlertRecord::getStatus, "FIRING")
                .last("LIMIT 1"));
        if (firing != null) {
            return;
        }
        LocalDateTime now = LocalDateTime.now();
        WdAlertRecord record = new WdAlertRecord();
        record.setAlertLevel(level);
        record.setTitle(title);
        record.setContent(content);
        record.setScopeType(scopeType);
        record.setScopeKey(scopeKey);
        record.setStatus("FIRING");
        record.setNotified(0);
        record.setFiredAt(now);
        alertRecordMapper.insert(record);
        try {
            notifyDispatcher.dispatch(record);
            record.setNotified(1);
            alertRecordMapper.updateById(record);
        } catch (Exception e) {
            log.warn("Notify failed: {}", e.getMessage());
        }
    }

    private void resolve(String scopeType, String scopeKey, String title, String content) {
        List<WdAlertRecord> firing = alertRecordMapper.selectList(new LambdaQueryWrapper<WdAlertRecord>()
                .eq(WdAlertRecord::getScopeType, scopeType)
                .eq(WdAlertRecord::getScopeKey, scopeKey)
                .eq(WdAlertRecord::getStatus, "FIRING"));
        LocalDateTime now = LocalDateTime.now();
        for (WdAlertRecord record : firing) {
            record.setStatus("RESOLVED");
            record.setResolvedAt(now);
            alertRecordMapper.updateById(record);
            WdAlertRecord recovery = new WdAlertRecord();
            recovery.setAlertLevel(AlertLevel.INFO.name());
            recovery.setTitle(title);
            recovery.setContent(content);
            recovery.setScopeType(scopeType);
            recovery.setScopeKey(scopeKey);
            recovery.setStatus("RESOLVED");
            recovery.setNotified(0);
            recovery.setFiredAt(now);
            recovery.setResolvedAt(now);
            alertRecordMapper.insert(recovery);
            try {
                notifyDispatcher.dispatch(recovery);
                recovery.setNotified(1);
                alertRecordMapper.updateById(recovery);
            } catch (Exception e) {
                log.warn("Recovery notify failed: {}", e.getMessage());
            }
        }
    }
}
