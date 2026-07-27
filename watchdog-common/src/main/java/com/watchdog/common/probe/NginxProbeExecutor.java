package com.watchdog.common.probe;

import com.watchdog.common.enums.MonitorType;
import com.watchdog.common.model.ProbeResult;
import com.watchdog.common.model.ProbeTargetDef;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Nginx stub_status probe.
 */
public class NginxProbeExecutor implements ProbeExecutor {

    private static final Pattern ACTIVE = Pattern.compile("Active connections:\\s*(\\d+)");
    private static final Pattern COUNTERS = Pattern.compile("(\\d+)\\s+(\\d+)\\s+(\\d+)");
    private static final Pattern RW = Pattern.compile("Reading:\\s*(\\d+)\\s+Writing:\\s*(\\d+)\\s+Waiting:\\s*(\\d+)");

    private final HttpClient httpClient = HttpClient.newBuilder().build();

    @Override
    public String type() {
        return MonitorType.NGINX.name();
    }

    @Override
    public ProbeResult probe(ProbeTargetDef target) {
        long start = System.currentTimeMillis();
        int timeout = target.getTimeoutMs() == null ? 5000 : target.getTimeoutMs();
        String url = target.getStatusUrl();
        ProbeResult.ProbeResultBuilder builder = ProbeResult.builder()
                .targetId(target.getId())
                .targetName(target.getName())
                .type(type())
                .timestamp(start);
        if (url == null || url.isBlank()) {
            return builder.healthy(false).message("statusUrl required").build();
        }
        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .timeout(Duration.ofMillis(timeout))
                    .GET()
                    .build();
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            long latency = System.currentTimeMillis() - start;
            if (response.statusCode() < 200 || response.statusCode() >= 400) {
                return builder.healthy(false).latencyMs(latency).message("HTTP " + response.statusCode()).build();
            }
            String body = response.body() == null ? "" : response.body();
            Matcher active = ACTIVE.matcher(body);
            Matcher rw = RW.matcher(body);
            ProbeResult result = builder.healthy(true).latencyMs(latency).message("nginx ok").build();
            if (active.find()) {
                result.putMetric("active", Integer.parseInt(active.group(1)));
            }
            if (rw.find()) {
                result.putMetric("reading", Integer.parseInt(rw.group(1)));
                result.putMetric("writing", Integer.parseInt(rw.group(2)));
                result.putMetric("waiting", Integer.parseInt(rw.group(3)));
            }
            Matcher counters = COUNTERS.matcher(body);
            if (counters.find()) {
                result.putMetric("accepts", Long.parseLong(counters.group(1)));
                result.putMetric("handled", Long.parseLong(counters.group(2)));
                result.putMetric("requests", Long.parseLong(counters.group(3)));
            }
            return result;
        } catch (Exception e) {
            return builder.healthy(false)
                    .latencyMs(System.currentTimeMillis() - start)
                    .message(e.getMessage())
                    .build();
        }
    }
}
