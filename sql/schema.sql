-- Watchdog 监控平台表结构（含表/字段注释）
CREATE DATABASE IF NOT EXISTS watchdog DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE watchdog;

CREATE TABLE IF NOT EXISTS wd_instance (
    id              BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    instance_id     VARCHAR(128) NOT NULL COMMENT '实例唯一标识',
    app_name        VARCHAR(128) NOT NULL COMMENT '应用名称',
    instance_type   VARCHAR(32)  NOT NULL COMMENT '实例类型：APP/AGENT',
    ip              VARCHAR(64)  NULL COMMENT 'IP地址',
    hostname        VARCHAR(128) NULL COMMENT '主机名',
    status          VARCHAR(32)  NOT NULL DEFAULT 'ONLINE' COMMENT '在线状态：ONLINE/OFFLINE',
    last_heartbeat  DATETIME(3)  NULL COMMENT '最近心跳时间',
    created_at      DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '创建时间',
    updated_at      DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3) COMMENT '更新时间',
    UNIQUE KEY uk_instance_id (instance_id),
    KEY idx_app_name (app_name),
    KEY idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='监控实例（应用客户端/Agent）';

CREATE TABLE IF NOT EXISTS wd_server_metric (
    id              BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    instance_id     VARCHAR(128) NOT NULL COMMENT '所属实例ID',
    cpu_usage       DOUBLE NULL COMMENT 'CPU使用率（%）',
    memory_usage    DOUBLE NULL COMMENT '内存使用率（%）',
    load1           DOUBLE NULL COMMENT '1分钟系统负载',
    metric_json     JSON NULL COMMENT '扩展指标JSON',
    collected_at    DATETIME(3) NOT NULL COMMENT '采集时间',
    KEY idx_instance_time (instance_id, collected_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='主机/服务器指标';

CREATE TABLE IF NOT EXISTS wd_jvm_metric (
    id              BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    instance_id     VARCHAR(128) NOT NULL COMMENT '所属实例ID',
    heap_usage      DOUBLE NULL COMMENT '堆内存使用率（%）',
    thread_count    INT NULL COMMENT '线程数',
    metric_json     JSON NULL COMMENT '扩展JVM指标JSON',
    collected_at    DATETIME(3) NOT NULL COMMENT '采集时间',
    KEY idx_instance_time (instance_id, collected_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='JVM指标';

CREATE TABLE IF NOT EXISTS wd_probe_target (
    id              BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    target_key      VARCHAR(128) NOT NULL COMMENT '探测目标唯一键',
    name            VARCHAR(128) NOT NULL COMMENT '目标名称',
    type            VARCHAR(32)  NOT NULL COMMENT '探测类型：HTTP/TCP/REDIS/MYSQL/MQTT/NGINX等',
    probe_source    VARCHAR(32)  NOT NULL DEFAULT 'SERVER' COMMENT '探测来源：SERVER/AGENT',
    agent_id        VARCHAR(128) NULL COMMENT '就近探测时指定的Agent实例ID',
    host            VARCHAR(128) NULL COMMENT '主机地址',
    port            INT NULL COMMENT '端口',
    jdbc_url        VARCHAR(512) NULL COMMENT '数据库JDBC连接串',
    username        VARCHAR(128) NULL COMMENT '认证用户名',
    password        VARCHAR(256) NULL COMMENT '认证密码',
    broker_url      VARCHAR(256) NULL COMMENT 'MQTT Broker地址',
    status_url      VARCHAR(512) NULL COMMENT 'Nginx/服务状态页URL',
    http_url        VARCHAR(512) NULL COMMENT 'HTTP探测URL',
    sql_text        VARCHAR(1024) NULL COMMENT '数据库探测SQL',
    warn_threshold  DOUBLE NULL COMMENT '告警警告阈值',
    error_threshold DOUBLE NULL COMMENT '告警错误阈值',
    timeout_ms      INT NOT NULL DEFAULT 5000 COMMENT '探测超时时间（毫秒）',
    enabled         TINYINT(1) NOT NULL DEFAULT 1 COMMENT '是否启用：1启用/0停用',
    consecutive_fail INT NOT NULL DEFAULT 0 COMMENT '连续失败次数',
    last_healthy    TINYINT(1) NULL COMMENT '最近一次是否健康：1健康/0异常',
    last_message    VARCHAR(512) NULL COMMENT '最近一次探测消息',
    last_latency_ms BIGINT NULL COMMENT '最近一次探测耗时（毫秒）',
    last_value      DOUBLE NULL COMMENT '最近一次探测数值',
    last_check_at   DATETIME(3) NULL COMMENT '最近一次探测时间',
    created_at      DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '创建时间',
    updated_at      DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3) COMMENT '更新时间',
    UNIQUE KEY uk_target_key (target_key),
    KEY idx_type (type),
    KEY idx_source (probe_source)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='第三方探测目标配置';

CREATE TABLE IF NOT EXISTS wd_probe_result (
    id              BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    target_key      VARCHAR(128) NOT NULL COMMENT '探测目标键',
    healthy         TINYINT(1) NOT NULL COMMENT '是否健康：1健康/0异常',
    latency_ms      BIGINT NULL COMMENT '探测耗时（毫秒）',
    value_num       DOUBLE NULL COMMENT '探测数值结果',
    message         VARCHAR(512) NULL COMMENT '探测结果消息',
    metrics_json    JSON NULL COMMENT '扩展探测指标JSON',
    checked_at      DATETIME(3) NOT NULL COMMENT '探测时间',
    KEY idx_target_time (target_key, checked_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='探测结果历史';

CREATE TABLE IF NOT EXISTS wd_alert_rule (
    id              BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    name            VARCHAR(128) NOT NULL COMMENT '规则名称',
    scope_type      VARCHAR(32)  NOT NULL COMMENT '作用范围类型：INSTANCE/TARGET',
    scope_key       VARCHAR(128) NULL COMMENT '作用对象键，空表示全部',
    metric_key      VARCHAR(64)  NULL COMMENT '指标键',
    operator        VARCHAR(16)  NULL COMMENT '比较运算符：GT/LT/EQ',
    threshold       DOUBLE NULL COMMENT '阈值',
    fail_times      INT NOT NULL DEFAULT 3 COMMENT '连续失败次数触发告警',
    alert_level     VARCHAR(16) NOT NULL DEFAULT 'ERROR' COMMENT '告警级别：INFO/WARN/ERROR',
    enabled         TINYINT(1) NOT NULL DEFAULT 1 COMMENT '是否启用：1启用/0停用',
    created_at      DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '创建时间',
    updated_at      DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3) COMMENT '更新时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='告警规则';

CREATE TABLE IF NOT EXISTS wd_alert_record (
    id              BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    alert_level     VARCHAR(16) NOT NULL COMMENT '告警级别：INFO/WARN/ERROR',
    title           VARCHAR(256) NOT NULL COMMENT '告警标题',
    content         VARCHAR(1024) NULL COMMENT '告警内容',
    scope_type      VARCHAR(32) NULL COMMENT '作用范围类型：INSTANCE/TARGET',
    scope_key       VARCHAR(128) NULL COMMENT '作用对象键',
    status          VARCHAR(32) NOT NULL DEFAULT 'FIRING' COMMENT '告警状态：FIRING/RESOLVED',
    notified        TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否已通知：1是/0否',
    fired_at        DATETIME(3) NOT NULL COMMENT '触发时间',
    resolved_at     DATETIME(3) NULL COMMENT '恢复时间',
    KEY idx_fired (fired_at),
    KEY idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='告警记录';

CREATE TABLE IF NOT EXISTS wd_notify_channel (
    id              BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    name            VARCHAR(128) NOT NULL COMMENT '通道名称',
    channel_type    VARCHAR(32)  NOT NULL COMMENT '通道类型：EMAIL/WEBHOOK',
    config_json     JSON NOT NULL COMMENT '通道配置JSON',
    enabled         TINYINT(1) NOT NULL DEFAULT 1 COMMENT '是否启用：1启用/0停用',
    created_at      DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '创建时间',
    updated_at      DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3) COMMENT '更新时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='通知通道配置';

CREATE TABLE IF NOT EXISTS wd_admin_user (
    id              BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    username        VARCHAR(64) NOT NULL COMMENT '登录用户名',
    password_hash   VARCHAR(128) NOT NULL COMMENT '密码（当前为明文占位，生产请改哈希）',
    created_at      DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '创建时间',
    UNIQUE KEY uk_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='管理台用户';

INSERT INTO wd_admin_user (username, password_hash)
SELECT 'admin', 'admin123'
WHERE NOT EXISTS (SELECT 1 FROM wd_admin_user WHERE username = 'admin');

INSERT INTO wd_alert_rule (name, scope_type, fail_times, alert_level, enabled)
SELECT 'default-target-fail', 'TARGET', 3, 'ERROR', 1
WHERE NOT EXISTS (SELECT 1 FROM wd_alert_rule WHERE name = 'default-target-fail');

INSERT INTO wd_alert_rule (name, scope_type, fail_times, alert_level, enabled)
SELECT 'default-instance-offline', 'INSTANCE', 1, 'ERROR', 1
WHERE NOT EXISTS (SELECT 1 FROM wd_alert_rule WHERE name = 'default-instance-offline');
