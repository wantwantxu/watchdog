package com.watchdog.server.notify;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.fasterxml.jackson.databind.JsonNode;
import com.watchdog.common.util.Jsons;
import com.watchdog.server.entity.WdAlertRecord;
import com.watchdog.server.entity.WdNotifyChannel;
import com.watchdog.server.mapper.WdNotifyChannelMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Component;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 告警通知分发（邮件、Webhook 等）。
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class NotifyDispatcher {

    private final WdNotifyChannelMapper notifyChannelMapper;
    private final ObjectProvider<JavaMailSender> mailSender;

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(5))
            .build();

    public void dispatch(WdAlertRecord record) {
        List<WdNotifyChannel> channels = notifyChannelMapper.selectList(new LambdaQueryWrapper<WdNotifyChannel>()
                .eq(WdNotifyChannel::getEnabled, 1));
        if (channels.isEmpty()) {
            log.info("No notify channel configured, alert: {}", record.getTitle());
            return;
        }
        for (WdNotifyChannel channel : channels) {
            try {
                if ("EMAIL".equalsIgnoreCase(channel.getChannelType())) {
                    sendEmail(channel, record);
                } else if ("WEBHOOK".equalsIgnoreCase(channel.getChannelType())) {
                    sendWebhook(channel, record);
                }
            } catch (Exception e) {
                log.warn("Channel {} notify failed: {}", channel.getName(), e.getMessage());
            }
        }
    }

    private void sendEmail(WdNotifyChannel channel, WdAlertRecord record) throws Exception {
        JavaMailSender sender = mailSender.getIfAvailable();
        if (sender == null) {
            log.warn("Mail sender not available");
            return;
        }
        JsonNode cfg = Jsons.mapper().readTree(safeJson(channel.getConfigJson()));
        String to = text(cfg, "to");
        String from = text(cfg, "from");
        if (to == null) {
            throw new IllegalStateException("email.to required");
        }
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to.split(","));
        if (from != null) {
            message.setFrom(from);
        }
        message.setSubject("[" + record.getAlertLevel() + "] " + record.getTitle());
        message.setText(record.getContent() == null ? record.getTitle() : record.getContent());
        sender.send(message);
    }

    private void sendWebhook(WdNotifyChannel channel, WdAlertRecord record) throws Exception {
        JsonNode cfg = Jsons.mapper().readTree(safeJson(channel.getConfigJson()));
        String url = text(cfg, "url");
        if (url == null) {
            throw new IllegalStateException("webhook.url required");
        }
        Map<String, Object> body = new HashMap<>();
        body.put("msgtype", "text");
        Map<String, String> text = new HashMap<>();
        text.put("content", "[" + record.getAlertLevel() + "] " + record.getTitle()
                + "\n" + (record.getContent() == null ? "" : record.getContent())
                + "\nstatus=" + record.getStatus());
        body.put("text", text);
        body.put("title", record.getTitle());
        body.put("level", record.getAlertLevel());
        body.put("content", record.getContent());
        body.put("status", record.getStatus());

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .timeout(Duration.ofSeconds(10))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(Jsons.toJson(body)))
                .build();
        HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() >= 400) {
            throw new IllegalStateException("webhook HTTP " + response.statusCode() + ": " + response.body());
        }
    }

    private String safeJson(String json) {
        return json == null || json.isBlank() ? "{}" : json;
    }

    private String text(JsonNode node, String field) {
        JsonNode v = node.get(field);
        return v == null || v.isNull() ? null : v.asText();
    }
}
