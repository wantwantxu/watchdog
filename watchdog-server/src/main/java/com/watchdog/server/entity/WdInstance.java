package com.watchdog.server.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("wd_instance")
public class WdInstance {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String instanceId;
    private String appName;
    private String instanceType;
    private String ip;
    private String hostname;
    private String status;
    private LocalDateTime lastHeartbeat;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
