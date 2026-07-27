package com.watchdog.server;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
@MapperScan("com.watchdog.server.mapper")
public class WatchdogServerApplication {

    public static void main(String[] args) {
        SpringApplication.run(WatchdogServerApplication.class, args);
    }
}
