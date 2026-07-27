package com.watchdog.common.probe;

import com.watchdog.common.enums.MonitorType;
import com.watchdog.common.model.ProbeResult;
import com.watchdog.common.model.ProbeTargetDef;

import java.net.InetSocketAddress;
import java.net.Socket;

/**
 * TCP port connectivity probe.
 */
public class TcpProbeExecutor implements ProbeExecutor {

    @Override
    public String type() {
        return MonitorType.TCP.name();
    }

    @Override
    public ProbeResult probe(ProbeTargetDef target) {
        long start = System.currentTimeMillis();
        int timeout = target.getTimeoutMs() == null ? 3000 : target.getTimeoutMs();
        String host = target.getHost();
        Integer port = target.getPort();
        ProbeResult.ProbeResultBuilder builder = ProbeResult.builder()
                .targetId(target.getId())
                .targetName(target.getName())
                .type(type())
                .timestamp(start);
        if (host == null || port == null) {
            return builder.healthy(false).message("host/port required").build();
        }
        try (Socket socket = new Socket()) {
            socket.connect(new InetSocketAddress(host, port), timeout);
            long latency = System.currentTimeMillis() - start;
            return builder.healthy(true).latencyMs(latency).message("tcp open").build();
        } catch (Exception e) {
            return builder.healthy(false)
                    .latencyMs(System.currentTimeMillis() - start)
                    .message(e.getMessage())
                    .build();
        }
    }
}
