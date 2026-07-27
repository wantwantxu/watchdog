-- Watchdog monitoring platform schema
CREATE DATABASE IF NOT EXISTS watchdog DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE watchdog;

CREATE TABLE IF NOT EXISTS wd_instance (
    id              BIGINT PRIMARY KEY AUTO_INCREMENT,
    instance_id     VARCHAR(128) NOT NULL,
    app_name        VARCHAR(128) NOT NULL,
    instance_type   VARCHAR(32)  NOT NULL COMMENT 'APP/AGENT',
    ip              VARCHAR(64)  NULL,
    hostname        VARCHAR(128) NULL,
    status          VARCHAR(32)  NOT NULL DEFAULT 'ONLINE',
    last_heartbeat  DATETIME(3)  NULL,
    created_at      DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at      DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    UNIQUE KEY uk_instance_id (instance_id),
    KEY idx_app_name (app_name),
    KEY idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS wd_server_metric (
    id              BIGINT PRIMARY KEY AUTO_INCREMENT,
    instance_id     VARCHAR(128) NOT NULL,
    cpu_usage       DOUBLE NULL,
    memory_usage    DOUBLE NULL,
    load1           DOUBLE NULL,
    metric_json     JSON NULL,
    collected_at    DATETIME(3) NOT NULL,
    KEY idx_instance_time (instance_id, collected_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS wd_jvm_metric (
    id              BIGINT PRIMARY KEY AUTO_INCREMENT,
    instance_id     VARCHAR(128) NOT NULL,
    heap_usage      DOUBLE NULL,
    thread_count    INT NULL,
    metric_json     JSON NULL,
    collected_at    DATETIME(3) NOT NULL,
    KEY idx_instance_time (instance_id, collected_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS wd_probe_target (
    id              BIGINT PRIMARY KEY AUTO_INCREMENT,
    target_key      VARCHAR(128) NOT NULL,
    name            VARCHAR(128) NOT NULL,
    type            VARCHAR(32)  NOT NULL,
    probe_source    VARCHAR(32)  NOT NULL DEFAULT 'SERVER' COMMENT 'SERVER/AGENT',
    agent_id        VARCHAR(128) NULL COMMENT 'when AGENT source',
    host            VARCHAR(128) NULL,
    port            INT NULL,
    jdbc_url        VARCHAR(512) NULL,
    username        VARCHAR(128) NULL,
    password        VARCHAR(256) NULL,
    broker_url      VARCHAR(256) NULL,
    status_url      VARCHAR(512) NULL,
    http_url        VARCHAR(512) NULL,
    sql_text        VARCHAR(1024) NULL,
    warn_threshold  DOUBLE NULL,
    error_threshold DOUBLE NULL,
    timeout_ms      INT NOT NULL DEFAULT 5000,
    enabled         TINYINT(1) NOT NULL DEFAULT 1,
    consecutive_fail INT NOT NULL DEFAULT 0,
    last_healthy    TINYINT(1) NULL,
    last_message    VARCHAR(512) NULL,
    last_latency_ms BIGINT NULL,
    last_value      DOUBLE NULL,
    last_check_at   DATETIME(3) NULL,
    created_at      DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at      DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    UNIQUE KEY uk_target_key (target_key),
    KEY idx_type (type),
    KEY idx_source (probe_source)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS wd_probe_result (
    id              BIGINT PRIMARY KEY AUTO_INCREMENT,
    target_key      VARCHAR(128) NOT NULL,
    healthy         TINYINT(1) NOT NULL,
    latency_ms      BIGINT NULL,
    value_num       DOUBLE NULL,
    message         VARCHAR(512) NULL,
    metrics_json    JSON NULL,
    checked_at      DATETIME(3) NOT NULL,
    KEY idx_target_time (target_key, checked_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS wd_alert_rule (
    id              BIGINT PRIMARY KEY AUTO_INCREMENT,
    name            VARCHAR(128) NOT NULL,
    scope_type      VARCHAR(32)  NOT NULL COMMENT 'INSTANCE/TARGET',
    scope_key       VARCHAR(128) NULL COMMENT 'null means all',
    metric_key      VARCHAR(64)  NULL,
    operator        VARCHAR(16)  NULL COMMENT 'GT/LT/EQ',
    threshold       DOUBLE NULL,
    fail_times      INT NOT NULL DEFAULT 3,
    alert_level     VARCHAR(16) NOT NULL DEFAULT 'ERROR',
    enabled         TINYINT(1) NOT NULL DEFAULT 1,
    created_at      DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at      DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS wd_alert_record (
    id              BIGINT PRIMARY KEY AUTO_INCREMENT,
    alert_level     VARCHAR(16) NOT NULL,
    title           VARCHAR(256) NOT NULL,
    content         VARCHAR(1024) NULL,
    scope_type      VARCHAR(32) NULL,
    scope_key       VARCHAR(128) NULL,
    status          VARCHAR(32) NOT NULL DEFAULT 'FIRING' COMMENT 'FIRING/RESOLVED',
    notified        TINYINT(1) NOT NULL DEFAULT 0,
    fired_at        DATETIME(3) NOT NULL,
    resolved_at     DATETIME(3) NULL,
    KEY idx_fired (fired_at),
    KEY idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS wd_notify_channel (
    id              BIGINT PRIMARY KEY AUTO_INCREMENT,
    name            VARCHAR(128) NOT NULL,
    channel_type    VARCHAR(32)  NOT NULL COMMENT 'EMAIL/WEBHOOK',
    config_json     JSON NOT NULL,
    enabled         TINYINT(1) NOT NULL DEFAULT 1,
    created_at      DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at      DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS wd_admin_user (
    id              BIGINT PRIMARY KEY AUTO_INCREMENT,
    username        VARCHAR(64) NOT NULL,
    password_hash   VARCHAR(128) NOT NULL,
    created_at      DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    UNIQUE KEY uk_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO wd_admin_user (username, password_hash)
SELECT 'admin', 'admin123'
WHERE NOT EXISTS (SELECT 1 FROM wd_admin_user WHERE username = 'admin');

INSERT INTO wd_alert_rule (name, scope_type, fail_times, alert_level, enabled)
SELECT 'default-target-fail', 'TARGET', 3, 'ERROR', 1
WHERE NOT EXISTS (SELECT 1 FROM wd_alert_rule WHERE name = 'default-target-fail');

INSERT INTO wd_alert_rule (name, scope_type, fail_times, alert_level, enabled)
SELECT 'default-instance-offline', 'INSTANCE', 1, 'ERROR', 1
WHERE NOT EXISTS (SELECT 1 FROM wd_alert_rule WHERE name = 'default-instance-offline');
