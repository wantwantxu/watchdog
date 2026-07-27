package com.watchdog.server.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("wd_alert_record")
public class WdAlertRecord {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String alertLevel;
    private String title;
    private String content;
    private String scopeType;
    private String scopeKey;
    private String status;
    private Integer notified;
    private LocalDateTime firedAt;
    private LocalDateTime resolvedAt;
}
