package com.watchdog.server.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("wd_probe_result")
public class WdProbeResult {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String targetKey;
    private Integer healthy;
    private Long latencyMs;
    private Double valueNum;
    private String message;
    private String metricsJson;
    private LocalDateTime checkedAt;
}
