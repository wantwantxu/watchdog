package com.watchdog.common.probe;

import com.watchdog.common.enums.MonitorType;
import com.watchdog.common.model.ProbeResult;
import com.watchdog.common.model.ProbeTargetDef;
import redis.clients.jedis.Jedis;
import redis.clients.jedis.JedisClientConfig;
import redis.clients.jedis.DefaultJedisClientConfig;
import redis.clients.jedis.HostAndPort;

/**
 * Redis PING probe.
 */
public class RedisProbeExecutor implements ProbeExecutor {

    @Override
    public String type() {
        return MonitorType.REDIS.name();
    }

    @Override
    public ProbeResult probe(ProbeTargetDef target) {
        long start = System.currentTimeMillis();
        int timeout = target.getTimeoutMs() == null ? 3000 : target.getTimeoutMs();
        String host = target.getHost() == null ? "127.0.0.1" : target.getHost();
        int port = target.getPort() == null ? 6379 : target.getPort();
        ProbeResult.ProbeResultBuilder builder = ProbeResult.builder()
                .targetId(target.getId())
                .targetName(target.getName())
                .type(type())
                .timestamp(start);
        JedisClientConfig config = DefaultJedisClientConfig.builder()
                .connectionTimeoutMillis(timeout)
                .socketTimeoutMillis(timeout)
                .password(target.getPassword())
                .build();
        try (Jedis jedis = new Jedis(new HostAndPort(host, port), config)) {
            String pong = jedis.ping();
            long latency = System.currentTimeMillis() - start;
            boolean ok = "PONG".equalsIgnoreCase(pong);
            ProbeResult result = builder.healthy(ok).latencyMs(latency).message(pong).build();
            try {
                String info = jedis.info("memory");
                for (String line : info.split("\r?\n")) {
                    if (line.startsWith("used_memory:")) {
                        result.putMetric("used_memory", Long.parseLong(line.substring("used_memory:".length()).trim()));
                    }
                }
            } catch (Exception ignored) {
                // optional metric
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
