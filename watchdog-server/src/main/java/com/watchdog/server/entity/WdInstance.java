package com.watchdog.server.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * 监控实例实体，对应表 wd_instance。
 * <p>表示接入平台的应用客户端（APP）或主机 Agent。</p>
 */
@Data
@TableName("wd_instance")
public class WdInstance {
    /** 主键ID */
    @TableId(type = IdType.AUTO)
    private Long id;
    /** 实例唯一标识 */
    private String instanceId;
    /** 应用名称 */
    private String appName;
    /** 实例类型：APP/AGENT */
    private String instanceType;
    /** IP地址 */
    private String ip;
    /** 主机名 */
    private String hostname;
    /** 在线状态：ONLINE/OFFLINE */
    private String status;
    /** 最近心跳时间 */
    private LocalDateTime lastHeartbeat;
    /** 创建时间 */
    private LocalDateTime createdAt;
    /** 更新时间 */
    private LocalDateTime updatedAt;
}
