package com.watchdog.common.protocol;

import com.fasterxml.jackson.databind.JsonNode;
import com.watchdog.common.enums.InstanceType;
import com.watchdog.common.enums.MonitorType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Unified monitor report packet from client or agent.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MonitorPacket {
    /** Application or agent instance id. */
    private String instanceId;
    /** Logical application / agent name. */
    private String appName;
    private InstanceType instanceType;
    private MonitorType type;
    /** Epoch millis. */
    private Long timestamp;
    /** Host IP if known. */
    private String ip;
    /** Hostname if known. */
    private String hostname;
    /** Type-specific payload. */
    private JsonNode payload;
}
