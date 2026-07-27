package com.watchdog.server.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("wd_probe_target")
public class WdProbeTarget {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String targetKey;
    private String name;
    private String type;
    private String probeSource;
    private String agentId;
    private String host;
    private Integer port;
    private String jdbcUrl;
    private String username;
    private String password;
    private String brokerUrl;
    private String statusUrl;
    private String httpUrl;
    @TableField("sql_text")
    private String sqlText;
    private Double warnThreshold;
    private Double errorThreshold;
    private Integer timeoutMs;
    private Integer enabled;
    private Integer consecutiveFail;
    private Integer lastHealthy;
    private String lastMessage;
    private Long lastLatencyMs;
    private Double lastValue;
    private LocalDateTime lastCheckAt;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
