package com.watchdog.server.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * 第三方探测目标实体，对应表 wd_probe_target。
 * <p>配置 HTTP/TCP/Redis/数据库/MQTT/Nginx 等探测项及最近探测状态。</p>
 */
@Data
@TableName("wd_probe_target")
public class WdProbeTarget {
    /** 主键ID */
    @TableId(type = IdType.AUTO)
    private Long id;
    /** 探测目标唯一键 */
    private String targetKey;
    /** 目标名称 */
    private String name;
    /** 探测类型：HTTP/TCP/REDIS/MYSQL/MQTT/NGINX等 */
    private String type;
    /** 探测来源：SERVER/AGENT */
    private String probeSource;
    /** 就近探测时指定的Agent实例ID */
    private String agentId;
    /** 主机地址 */
    private String host;
    /** 端口 */
    private Integer port;
    /** 数据库JDBC连接串 */
    private String jdbcUrl;
    /** 认证用户名 */
    private String username;
    /** 认证密码 */
    private String password;
    /** MQTT Broker地址 */
    private String brokerUrl;
    /** Nginx/服务状态页URL */
    private String statusUrl;
    /** HTTP探测URL */
    private String httpUrl;
    /** 数据库探测SQL */
    @TableField("sql_text")
    private String sqlText;
    /** 告警警告阈值 */
    private Double warnThreshold;
    /** 告警错误阈值 */
    private Double errorThreshold;
    /** 探测超时时间（毫秒） */
    private Integer timeoutMs;
    /** 是否启用：1启用/0停用 */
    private Integer enabled;
    /** 连续失败次数 */
    private Integer consecutiveFail;
    /** 最近一次是否健康：1健康/0异常 */
    private Integer lastHealthy;
    /** 最近一次探测消息 */
    private String lastMessage;
    /** 最近一次探测耗时（毫秒） */
    private Long lastLatencyMs;
    /** 最近一次探测数值 */
    private Double lastValue;
    /** 最近一次探测时间 */
    private LocalDateTime lastCheckAt;
    /** 创建时间 */
    private LocalDateTime createdAt;
    /** 更新时间 */
    private LocalDateTime updatedAt;
}
