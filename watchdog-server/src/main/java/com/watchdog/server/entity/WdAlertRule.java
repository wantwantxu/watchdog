package com.watchdog.server.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * 告警规则实体，对应表 wd_alert_rule。
 */
@Data
@TableName("wd_alert_rule")
public class WdAlertRule {
    /** 主键ID */
    @TableId(type = IdType.AUTO)
    private Long id;
    /** 规则名称 */
    private String name;
    /** 作用范围类型：INSTANCE/TARGET */
    private String scopeType;
    /** 作用对象键，空表示全部 */
    private String scopeKey;
    /** 指标键 */
    private String metricKey;
    /** 比较运算符：GT/LT/EQ */
    private String operator;
    /** 阈值 */
    private Double threshold;
    /** 连续失败次数触发告警 */
    private Integer failTimes;
    /** 告警级别：INFO/WARN/ERROR */
    private String alertLevel;
    /** 是否启用：1启用/0停用 */
    private Integer enabled;
    /** 创建时间 */
    private LocalDateTime createdAt;
    /** 更新时间 */
    private LocalDateTime updatedAt;
}
