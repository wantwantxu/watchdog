package com.watchdog.server.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.watchdog.common.model.ProbeResult;
import com.watchdog.common.protocol.ApiResponse;
import com.watchdog.server.entity.WdAlertRecord;
import com.watchdog.server.entity.WdInstance;
import com.watchdog.server.entity.WdJvmMetric;
import com.watchdog.server.entity.WdNotifyChannel;
import com.watchdog.server.entity.WdProbeTarget;
import com.watchdog.server.entity.WdServerMetric;
import com.watchdog.server.mapper.WdJvmMetricMapper;
import com.watchdog.server.mapper.WdNotifyChannelMapper;
import com.watchdog.server.mapper.WdProbeTargetMapper;
import com.watchdog.server.mapper.WdServerMetricMapper;
import com.watchdog.server.service.DashboardService;
import com.watchdog.server.service.ProbeService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class QueryController {

    private final DashboardService dashboardService;
    private final WdProbeTargetMapper probeTargetMapper;
    private final WdNotifyChannelMapper notifyChannelMapper;
    private final WdServerMetricMapper serverMetricMapper;
    private final WdJvmMetricMapper jvmMetricMapper;
    private final ProbeService probeService;

    @GetMapping("/overview")
    public ApiResponse<Map<String, Object>> overview() {
        return ApiResponse.ok(dashboardService.overview());
    }

    @GetMapping("/instances")
    public ApiResponse<List<WdInstance>> instances(@RequestParam(required = false) String type) {
        return ApiResponse.ok(dashboardService.listInstances(type));
    }

    @GetMapping("/targets")
    public ApiResponse<List<WdProbeTarget>> targets(@RequestParam(required = false) String type) {
        return ApiResponse.ok(dashboardService.listTargets(type));
    }

    @PostMapping("/targets")
    public ApiResponse<WdProbeTarget> createTarget(@RequestBody WdProbeTarget target) {
        LocalDateTime now = LocalDateTime.now();
        if (target.getTargetKey() == null || target.getTargetKey().isBlank()) {
            target.setTargetKey(UUID.randomUUID().toString().replace("-", ""));
        }
        if (target.getProbeSource() == null) {
            target.setProbeSource("SERVER");
        }
        if (target.getEnabled() == null) {
            target.setEnabled(1);
        }
        if (target.getTimeoutMs() == null) {
            target.setTimeoutMs(5000);
        }
        target.setConsecutiveFail(0);
        target.setCreatedAt(now);
        target.setUpdatedAt(now);
        probeTargetMapper.insert(target);
        return ApiResponse.ok(target);
    }

    @PutMapping("/targets/{id}")
    public ApiResponse<WdProbeTarget> updateTarget(@PathVariable Long id, @RequestBody WdProbeTarget target) {
        target.setId(id);
        target.setUpdatedAt(LocalDateTime.now());
        probeTargetMapper.updateById(target);
        return ApiResponse.ok(probeTargetMapper.selectById(id));
    }

    @DeleteMapping("/targets/{id}")
    public ApiResponse<Void> deleteTarget(@PathVariable Long id) {
        probeTargetMapper.deleteById(id);
        return ApiResponse.ok();
    }

    @PostMapping("/targets/{id}/probe")
    public ApiResponse<ProbeResult> probeNow(@PathVariable Long id) {
        WdProbeTarget target = probeTargetMapper.selectById(id);
        if (target == null) {
            return ApiResponse.fail("target not found");
        }
        return ApiResponse.ok(probeService.probeOnce(target));
    }

    @GetMapping("/alerts")
    public ApiResponse<List<WdAlertRecord>> alerts(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "100") int limit) {
        return ApiResponse.ok(dashboardService.listAlerts(status, limit));
    }

    @GetMapping("/notify-channels")
    public ApiResponse<List<WdNotifyChannel>> channels() {
        return ApiResponse.ok(notifyChannelMapper.selectList(null));
    }

    @PostMapping("/notify-channels")
    public ApiResponse<WdNotifyChannel> createChannel(@RequestBody WdNotifyChannel channel) {
        LocalDateTime now = LocalDateTime.now();
        if (channel.getEnabled() == null) {
            channel.setEnabled(1);
        }
        channel.setCreatedAt(now);
        channel.setUpdatedAt(now);
        notifyChannelMapper.insert(channel);
        return ApiResponse.ok(channel);
    }

    @DeleteMapping("/notify-channels/{id}")
    public ApiResponse<Void> deleteChannel(@PathVariable Long id) {
        notifyChannelMapper.deleteById(id);
        return ApiResponse.ok();
    }

    @GetMapping("/metrics/server/{instanceId}")
    public ApiResponse<List<WdServerMetric>> serverMetrics(
            @PathVariable String instanceId,
            @RequestParam(defaultValue = "50") int limit) {
        return ApiResponse.ok(serverMetricMapper.selectList(new LambdaQueryWrapper<WdServerMetric>()
                .eq(WdServerMetric::getInstanceId, instanceId)
                .orderByDesc(WdServerMetric::getCollectedAt)
                .last("LIMIT " + Math.min(limit, 200))));
    }

    @GetMapping("/metrics/jvm/{instanceId}")
    public ApiResponse<List<WdJvmMetric>> jvmMetrics(
            @PathVariable String instanceId,
            @RequestParam(defaultValue = "50") int limit) {
        return ApiResponse.ok(jvmMetricMapper.selectList(new LambdaQueryWrapper<WdJvmMetric>()
                .eq(WdJvmMetric::getInstanceId, instanceId)
                .orderByDesc(WdJvmMetric::getCollectedAt)
                .last("LIMIT " + Math.min(limit, 200))));
    }

    @PostMapping("/auth/login")
    public ApiResponse<Map<String, String>> login(@RequestBody Map<String, String> body) {
        String username = body.getOrDefault("username", "");
        String password = body.getOrDefault("password", "");
        if ("admin".equals(username) && "admin123".equals(password)) {
            return ApiResponse.ok(Map.of("token", "watchdog-admin-token", "username", "admin"));
        }
        return ApiResponse.fail("invalid username or password");
    }
}
