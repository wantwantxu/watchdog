package com.watchdog.server.controller;

import com.watchdog.common.protocol.ApiResponse;
import com.watchdog.common.protocol.MonitorPacket;
import com.watchdog.server.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 监控上报接收接口。
 */
@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;

    @PostMapping("/report")
    public ApiResponse<Void> report(@RequestBody MonitorPacket packet) {
        reportService.ingest(packet);
        return ApiResponse.ok();
    }
}
