package com.watchdog.server.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("wd_alert_rule")
public class WdAlertRule {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String name;
    private String scopeType;
    private String scopeKey;
    private String metricKey;
    private String operator;
    private Double threshold;
    private Integer failTimes;
    private String alertLevel;
    private Integer enabled;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
