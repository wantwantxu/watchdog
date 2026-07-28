package com.watchdog.server.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.watchdog.common.model.ProbeResult;
import com.watchdog.common.model.ProbeTargetDef;
import com.watchdog.common.probe.ProbeRegistry;
import com.watchdog.common.util.Jsons;
import com.watchdog.server.entity.WdProbeResult;
import com.watchdog.server.entity.WdProbeTarget;
import com.watchdog.server.mapper.WdProbeResultMapper;
import com.watchdog.server.mapper.WdProbeTargetMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 服务端探测执行与结果落库。
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ProbeService {

    private final WdProbeTargetMapper probeTargetMapper;
    private final WdProbeResultMapper probeResultMapper;
    private final ReportService reportService;
    private final AlertService alertService;
    private final ProbeRegistry probeRegistry = new ProbeRegistry();

    public void runServerProbes() {
        List<WdProbeTarget> targets = probeTargetMapper.selectList(new LambdaQueryWrapper<WdProbeTarget>()
                .eq(WdProbeTarget::getEnabled, 1)
                .eq(WdProbeTarget::getProbeSource, "SERVER"));
        for (WdProbeTarget target : targets) {
            try {
                ProbeResult result = probeRegistry.probe(toDef(target));
                persist(target, result);
            } catch (Exception e) {
                log.warn("Probe {} failed: {}", target.getTargetKey(), e.getMessage());
            }
        }
    }

    public ProbeResult probeOnce(WdProbeTarget target) {
        ProbeResult result = probeRegistry.probe(toDef(target));
        persist(target, result);
        return result;
    }

    private void persist(WdProbeTarget target, ProbeResult result) {
        LocalDateTime now = LocalDateTime.now();
        WdProbeResult history = new WdProbeResult();
        history.setTargetKey(target.getTargetKey());
        history.setHealthy(result.isHealthy() ? 1 : 0);
        history.setLatencyMs(result.getLatencyMs());
        history.setValueNum(result.getValue());
        history.setMessage(result.getMessage());
        history.setMetricsJson(result.getMetrics() == null ? null : Jsons.toJson(result.getMetrics()));
        history.setCheckedAt(now);
        probeResultMapper.insert(history);

        reportService.applyProbeState(target, result, now);
        target.setUpdatedAt(now);
        probeTargetMapper.updateById(target);
        alertService.onProbeResult(target, result);
    }

    public ProbeTargetDef toDef(WdProbeTarget t) {
        return ProbeTargetDef.builder()
                .id(t.getTargetKey())
                .name(t.getName())
                .type(t.getType())
                .probeSource(t.getProbeSource())
                .host(t.getHost())
                .port(t.getPort())
                .jdbcUrl(t.getJdbcUrl())
                .username(t.getUsername())
                .password(t.getPassword())
                .brokerUrl(t.getBrokerUrl())
                .statusUrl(t.getStatusUrl())
                .httpUrl(t.getHttpUrl())
                .sql(t.getSqlText())
                .warnThreshold(t.getWarnThreshold())
                .errorThreshold(t.getErrorThreshold())
                .timeoutMs(t.getTimeoutMs())
                .enabled(t.getEnabled() != null && t.getEnabled() == 1)
                .build();
    }
}
