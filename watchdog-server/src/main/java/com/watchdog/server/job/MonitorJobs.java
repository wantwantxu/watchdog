package com.watchdog.server.job;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.watchdog.common.enums.OnlineStatus;
import com.watchdog.server.config.WatchdogServerProperties;
import com.watchdog.server.entity.WdInstance;
import com.watchdog.server.mapper.WdInstanceMapper;
import com.watchdog.server.service.AlertService;
import com.watchdog.server.service.ProbeService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 定时离线检测与服务端探测任务。
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class MonitorJobs {

    private final WdInstanceMapper instanceMapper;
    private final AlertService alertService;
    private final ProbeService probeService;
    private final WatchdogServerProperties properties;

    @Scheduled(fixedDelayString = "${watchdog.server.offline-check-interval-ms:15000}")
    public void checkOfflineInstances() {
        LocalDateTime threshold = LocalDateTime.now()
                .minusNanos(properties.getHeartbeatTimeoutMs() * 1_000_000L);
        List<WdInstance> online = instanceMapper.selectList(new LambdaQueryWrapper<WdInstance>()
                .eq(WdInstance::getStatus, OnlineStatus.ONLINE.name())
                .lt(WdInstance::getLastHeartbeat, threshold));
        for (WdInstance instance : online) {
            instance.setStatus(OnlineStatus.OFFLINE.name());
            instance.setUpdatedAt(LocalDateTime.now());
            instanceMapper.updateById(instance);
            alertService.onInstanceOffline(instance);
            log.info("Instance marked offline: {}", instance.getInstanceId());
        }
    }

    @Scheduled(fixedDelayString = "${watchdog.server.probe-interval-ms:30000}")
    public void runCentralProbes() {
        probeService.runServerProbes();
    }
}
