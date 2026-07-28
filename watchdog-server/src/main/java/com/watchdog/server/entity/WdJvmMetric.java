package com.watchdog.server.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * JVM指标实体，对应表 wd_jvm_metric。
 * <p>由应用客户端采集上报的堆内存、线程数等 JVM 指标。</p>
 */
@Data
@TableName("wd_jvm_metric")
public class WdJvmMetric {
    /** 主键ID */
    @TableId(type = IdType.AUTO)
    private Long id;
    /** 所属实例ID */
    private String instanceId;
    /** 堆内存使用率（%） */
    private Double heapUsage;
    /** 线程数 */
    private Integer threadCount;
    /** 扩展JVM指标JSON */
    private String metricJson;
    /** 采集时间 */
    private LocalDateTime collectedAt;
}
