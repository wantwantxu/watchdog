package com.watchdog.common.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Probe target definition shared by agent config and server DB.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProbeTargetDef {
    private String id;
    private String name;
    private String type;
    private String probeSource;
    private String host;
    private Integer port;
    private String jdbcUrl;
    private String username;
    private String password;
    private String brokerUrl;
    private String statusUrl;
    private String httpUrl;
    private String sql;
    private Double warnThreshold;
    private Double errorThreshold;
    private Integer timeoutMs;
    private Boolean enabled;
    /** Extra JSON config. */
    private String extra;
}
