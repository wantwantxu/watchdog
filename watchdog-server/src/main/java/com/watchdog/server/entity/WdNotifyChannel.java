package com.watchdog.server.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("wd_notify_channel")
public class WdNotifyChannel {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String name;
    private String channelType;
    private String configJson;
    private Integer enabled;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
