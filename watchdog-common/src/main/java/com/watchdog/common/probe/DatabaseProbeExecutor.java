package com.watchdog.common.probe;

import com.watchdog.common.enums.MonitorType;
import com.watchdog.common.model.ProbeResult;
import com.watchdog.common.model.ProbeTargetDef;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.sql.Statement;
import java.util.Properties;

/**
 * Database connectivity and optional business SQL probe.
 */
public class DatabaseProbeExecutor implements ProbeExecutor {

    private final boolean businessMode;

    public DatabaseProbeExecutor() {
        this(false);
    }

    public DatabaseProbeExecutor(boolean businessMode) {
        this.businessMode = businessMode;
    }

    @Override
    public String type() {
        return businessMode ? MonitorType.BUSINESS.name() : MonitorType.DATABASE.name();
    }

    @Override
    public ProbeResult probe(ProbeTargetDef target) {
        long start = System.currentTimeMillis();
        int timeout = target.getTimeoutMs() == null ? 5000 : target.getTimeoutMs();
        ProbeResult.ProbeResultBuilder builder = ProbeResult.builder()
                .targetId(target.getId())
                .targetName(target.getName())
                .type(type())
                .timestamp(start);
        if (target.getJdbcUrl() == null || target.getJdbcUrl().isBlank()) {
            return builder.healthy(false).message("jdbcUrl required").build();
        }
        Properties props = new Properties();
        if (target.getUsername() != null) {
            props.setProperty("user", target.getUsername());
        }
        if (target.getPassword() != null) {
            props.setProperty("password", target.getPassword());
        }
        props.setProperty("connectTimeout", String.valueOf(timeout));
        props.setProperty("socketTimeout", String.valueOf(timeout));
        try (Connection conn = DriverManager.getConnection(target.getJdbcUrl(), props);
             Statement stmt = conn.createStatement()) {
            stmt.setQueryTimeout(Math.max(1, timeout / 1000));
            String sql = target.getSql();
            if (sql == null || sql.isBlank()) {
                sql = "SELECT 1";
            }
            try (ResultSet rs = stmt.executeQuery(sql)) {
                long latency = System.currentTimeMillis() - start;
                Double value = null;
                if (rs.next()) {
                    Object first = rs.getObject(1);
                    if (first instanceof Number) {
                        value = ((Number) first).doubleValue();
                    }
                }
                boolean healthy = true;
                String message = "db ok";
                if (businessMode && value != null) {
                    if (target.getErrorThreshold() != null && value >= target.getErrorThreshold()) {
                        healthy = false;
                        message = "value " + value + " >= errorThreshold " + target.getErrorThreshold();
                    } else if (target.getWarnThreshold() != null && value >= target.getWarnThreshold()) {
                        healthy = false;
                        message = "value " + value + " >= warnThreshold " + target.getWarnThreshold();
                    } else {
                        message = "value=" + value;
                    }
                }
                ProbeResult result = builder.healthy(healthy)
                        .latencyMs(latency)
                        .value(value)
                        .message(message)
                        .build();
                result.putMetric("value", value);
                return result;
            }
        } catch (Exception e) {
            return builder.healthy(false)
                    .latencyMs(System.currentTimeMillis() - start)
                    .message(e.getMessage())
                    .build();
        }
    }
}
