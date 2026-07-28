package com.watchdog.server.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * 主机/服务器指标实体，对应表 wd_server_metric。
 * <p>由 Agent 采集上报的 CPU、内存、负载等主机指标。</p>
 */
@Data
@TableName("wd_server_metric")
public class WdServerMetric {
    /** 主键ID */
    @TableId(type = IdType.AUTO)
    private Long id;
    /** 所属实例ID */
    private String instanceId;
    /** CPU使用率（%） */
    private Double cpuUsage;
    /** 内存使用率（%） */
    private Double memoryUsage;
    /** 1分钟系统负载 */
    private Double load1;
    /** 扩展指标JSON */
    private String metricJson;
    /** 采集时间 */
    private LocalDateTime collectedAt;
}
