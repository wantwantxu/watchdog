package com.watchdog.server.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * 通知通道配置实体，对应表 wd_notify_channel。
 */
@Data
@TableName("wd_notify_channel")
public class WdNotifyChannel {
    /** 主键ID */
    @TableId(type = IdType.AUTO)
    private Long id;
    /** 通道名称 */
    private String name;
    /** 通道类型：EMAIL/WEBHOOK */
    private String channelType;
    /** 通道配置JSON */
    private String configJson;
    /** 是否启用：1启用/0停用 */
    private Integer enabled;
    /** 创建时间 */
    private LocalDateTime createdAt;
    /** 更新时间 */
    private LocalDateTime updatedAt;
}
