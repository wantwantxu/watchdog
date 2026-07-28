package com.watchdog.agent;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * Watchdog Agent 启动入口。
 */
@SpringBootApplication
@EnableScheduling
public class WatchdogAgentApplication {

    public static void main(String[] args) {
        SpringApplication.run(WatchdogAgentApplication.class, args);
    }
}
