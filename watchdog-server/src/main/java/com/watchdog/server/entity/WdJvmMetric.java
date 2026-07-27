package com.watchdog.server.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("wd_jvm_metric")
public class WdJvmMetric {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String instanceId;
    private Double heapUsage;
    private Integer threadCount;
    private String metricJson;
    private LocalDateTime collectedAt;
}
