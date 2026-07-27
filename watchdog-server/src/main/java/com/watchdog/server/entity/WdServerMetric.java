package com.watchdog.server.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("wd_server_metric")
public class WdServerMetric {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String instanceId;
    private Double cpuUsage;
    private Double memoryUsage;
    private Double load1;
    private String metricJson;
    private LocalDateTime collectedAt;
}
