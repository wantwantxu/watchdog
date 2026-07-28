package com.watchdog.server.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * 告警记录实体，对应表 wd_alert_record。
 */
@Data
@TableName("wd_alert_record")
public class WdAlertRecord {
    /** 主键ID */
    @TableId(type = IdType.AUTO)
    private Long id;
    /** 告警级别：INFO/WARN/ERROR */
    private String alertLevel;
    /** 告警标题 */
    private String title;
    /** 告警内容 */
    private String content;
    /** 作用范围类型：INSTANCE/TARGET */
    private String scopeType;
    /** 作用对象键 */
    private String scopeKey;
    /** 告警状态：FIRING/RESOLVED */
    private String status;
    /** 是否已通知：1是/0否 */
    private Integer notified;
    /** 触发时间 */
    private LocalDateTime firedAt;
    /** 恢复时间 */
    private LocalDateTime resolvedAt;
}
