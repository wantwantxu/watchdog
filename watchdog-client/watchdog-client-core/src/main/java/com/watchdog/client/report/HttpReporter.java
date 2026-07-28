package com.watchdog.client.report;

import com.watchdog.common.protocol.ApiResponse;
import com.watchdog.common.protocol.MonitorPacket;
import com.watchdog.common.util.Jsons;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

/**
 * 通过 HTTP 向 Server 上报监控数据包。
 */
public class HttpReporter {

    private static final Logger log = LoggerFactory.getLogger(HttpReporter.class);

    private final String serverUrl;
    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(5))
            .build();

    public HttpReporter(String serverUrl) {
        this.serverUrl = serverUrl.endsWith("/") ? serverUrl.substring(0, serverUrl.length() - 1) : serverUrl;
    }

    public void report(MonitorPacket packet) {
        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(serverUrl + "/api/v1/report"))
                    .timeout(Duration.ofSeconds(10))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(Jsons.toJson(packet)))
                    .build();
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() >= 400) {
                log.warn("Report failed HTTP {}: {}", response.statusCode(), response.body());
                return;
            }
            ApiResponse<?> api = Jsons.fromJson(response.body(), ApiResponse.class);
            if (api.getCode() != 0) {
                log.warn("Report rejected: {}", api.getMessage());
            }
        } catch (Exception e) {
            log.warn("Report error: {}", e.getMessage());
        }
    }
}
