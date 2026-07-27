package com.watchdog.common.probe;

import com.watchdog.common.enums.MonitorType;
import com.watchdog.common.model.ProbeResult;
import com.watchdog.common.model.ProbeTargetDef;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

/**
 * Generic HTTP availability probe.
 */
public class HttpProbeExecutor implements ProbeExecutor {

    private final HttpClient httpClient = HttpClient.newBuilder()
            .followRedirects(HttpClient.Redirect.NORMAL)
            .build();

    @Override
    public String type() {
        return MonitorType.HTTP.name();
    }

    @Override
    public ProbeResult probe(ProbeTargetDef target) {
        long start = System.currentTimeMillis();
        int timeout = target.getTimeoutMs() == null ? 5000 : target.getTimeoutMs();
        String url = target.getHttpUrl() != null ? target.getHttpUrl() : target.getStatusUrl();
        ProbeResult.ProbeResultBuilder builder = ProbeResult.builder()
                .targetId(target.getId())
                .targetName(target.getName())
                .type(type())
                .timestamp(start);
        if (url == null || url.isBlank()) {
            return builder.healthy(false).message("httpUrl required").build();
        }
        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .timeout(Duration.ofMillis(timeout))
                    .GET()
                    .build();
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            long latency = System.currentTimeMillis() - start;
            boolean ok = response.statusCode() >= 200 && response.statusCode() < 400;
            ProbeResult result = builder.healthy(ok)
                    .latencyMs(latency)
                    .message("HTTP " + response.statusCode())
                    .build();
            result.putMetric("statusCode", response.statusCode());
            result.putMetric("bodyLength", response.body() == null ? 0 : response.body().length());
            return result;
        } catch (Exception e) {
            return builder.healthy(false)
                    .latencyMs(System.currentTimeMillis() - start)
                    .message(e.getMessage())
                    .build();
        }
    }
}
