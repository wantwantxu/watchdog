package com.watchdog.common.probe;

import com.watchdog.common.enums.MonitorType;
import com.watchdog.common.model.ProbeResult;
import com.watchdog.common.model.ProbeTargetDef;
import org.eclipse.paho.client.mqttv3.MqttClient;
import org.eclipse.paho.client.mqttv3.MqttConnectOptions;
import org.eclipse.paho.client.mqttv3.persist.MemoryPersistence;

import java.util.UUID;

/**
 * MQTT broker connectivity probe.
 */
public class MqttProbeExecutor implements ProbeExecutor {

    @Override
    public String type() {
        return MonitorType.MQTT.name();
    }

    @Override
    public ProbeResult probe(ProbeTargetDef target) {
        long start = System.currentTimeMillis();
        int timeout = target.getTimeoutMs() == null ? 5000 : target.getTimeoutMs();
        String broker = target.getBrokerUrl();
        ProbeResult.ProbeResultBuilder builder = ProbeResult.builder()
                .targetId(target.getId())
                .targetName(target.getName())
                .type(type())
                .timestamp(start);
        if (broker == null || broker.isBlank()) {
            return builder.healthy(false).message("brokerUrl required").build();
        }
        String clientId = "watchdog-probe-" + UUID.randomUUID();
        MqttClient client = null;
        try {
            client = new MqttClient(broker, clientId, new MemoryPersistence());
            MqttConnectOptions options = new MqttConnectOptions();
            options.setAutomaticReconnect(false);
            options.setCleanSession(true);
            options.setConnectionTimeout(Math.max(1, timeout / 1000));
            if (target.getUsername() != null) {
                options.setUserName(target.getUsername());
            }
            if (target.getPassword() != null) {
                options.setPassword(target.getPassword().toCharArray());
            }
            client.connect(options);
            long latency = System.currentTimeMillis() - start;
            return builder.healthy(true).latencyMs(latency).message("mqtt connected").build();
        } catch (Exception e) {
            return builder.healthy(false)
                    .latencyMs(System.currentTimeMillis() - start)
                    .message(e.getMessage())
                    .build();
        } finally {
            if (client != null) {
                try {
                    if (client.isConnected()) {
                        client.disconnect();
                    }
                    client.close();
                } catch (Exception ignored) {
                    // ignore
                }
            }
        }
    }
}
