package com.watchdog.server.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * 探测结果历史实体，对应表 wd_probe_result。
 */
@Data
@TableName("wd_probe_result")
public class WdProbeResult {
    /** 主键ID */
    @TableId(type = IdType.AUTO)
    private Long id;
    /** 探测目标键 */
    private String targetKey;
    /** 是否健康：1健康/0异常 */
    private Integer healthy;
    /** 探测耗时（毫秒） */
    private Long latencyMs;
    /** 探测数值结果 */
    private Double valueNum;
    /** 探测结果消息 */
    private String message;
    /** 扩展探测指标JSON */
    private String metricsJson;
    /** 探测时间 */
    private LocalDateTime checkedAt;
}
