# Watchdog 监控平台

灵活可配置的监控平台，参考 [Phoenix](https://gitee.com/monitoring-platform/phoenix) 四端架构实现。支持服务器、应用、Nginx / Redis / 数据库 / MQTT 及业务数据状态监控；第三方探测支持 **服务端集中探测** 与 **Agent 就近探测**。

> 运行环境：JDK 11+、Maven 3.8+

## 模块

| 模块 | 说明 |
|------|------|
| `watchdog-common` | 协议、DTO、通用探测执行器 |
| `watchdog-client-core` | 客户端核心（心跳 / JVM / 业务埋点） |
| `watchdog-client-spring-boot-starter` | Spring Boot 无侵入接入 |
| `watchdog-agent` | 主机指标（OSHI）+ 本地第三方探测 |
| `watchdog-server` | 接收上报、集中探测、告警、查询 API |
| `watchdog-ui` | Vue3 管理台 |

## 快速开始

### 1. 编译

```bash
mvn -DskipTests clean install
```

### 2. 启动 Server（默认内置 H2，无需 MySQL）

```bash
cd watchdog-server
mvn spring-boot:run
# 或
java -jar target/watchdog-server-1.0.0-SNAPSHOT.jar
```

访问：http://127.0.0.1:8080

使用 MySQL：

```bash
# 先执行 sql/schema.sql（含表/字段注释）；已有库可补跑 sql/schema-comments.sql
java -jar target/watchdog-server-1.0.0-SNAPSHOT.jar --spring.profiles.active=mysql
```

### 3. 构建 UI（产物写入 server 静态目录）

```bash
cd watchdog-ui
npm install
npm run build
# 然后重新打包/启动 server
```

开发模式：

```bash
npm run dev
# http://127.0.0.1:5173  代理到 8080
```

### 4. 启动 Agent

```bash
cd watchdog-agent
mvn spring-boot:run
```

编辑 `watchdog-agent/src/main/resources/application.yml` 配置本地探针。

## 业务应用接入（无侵入）

Maven 依赖（需先 `mvn install`）：

```xml
<dependency>
  <groupId>com.watchdog</groupId>
  <artifactId>watchdog-client-spring-boot-starter</artifactId>
  <version>1.0.0-SNAPSHOT</version>
</dependency>
```

`application.yml`：

```yaml
watchdog:
  enabled: true
  server-url: http://127.0.0.1:8080
  app-name: order-service
  # instance-id: 可选，默认 appName-hostname
  heartbeat-interval-ms: 15000
  jvm-interval-ms: 30000
```

无需改业务代码。可选业务埋点：

```java
@Autowired
private WatchdogMeter watchdogMeter;

watchdogMeter.gauge("order.lag", 12);
```

## Agent 探测配置示例

```yaml
watchdog:
  server-url: http://127.0.0.1:8080
  agent-id: agent-prod-01
  probes:
    - type: REDIS
      name: local-redis
      host: 127.0.0.1
      port: 6379
    - type: DATABASE
      name: local-mysql
      jdbc-url: jdbc:mysql://127.0.0.1:3306/biz
      username: monitor
      password: monitor
    - type: MQTT
      name: local-emqx
      broker-url: tcp://127.0.0.1:1883
    - type: NGINX
      name: local-nginx
      status-url: http://127.0.0.1/nginx_status
    - type: BUSINESS
      name: order-lag
      jdbc-url: jdbc:mysql://127.0.0.1:3306/biz
      username: monitor
      password: monitor
      sql: "SELECT COUNT(*) AS lag FROM outbox WHERE status=0"
      warn-threshold: 100
      error-threshold: 1000
```

## 服务端集中探测

在 UI「探测目标」中新增目标，将 **探测来源** 设为 `SERVER`，由 watchdog-server 定时主动探测（适合网络可达的远端组件）。

## 告警通知

在 UI「配置」中添加通知渠道：

- **WEBHOOK**：`{"url":"https://oapi.dingtalk.com/robot/send?access_token=xxx"}`
- **EMAIL**：配置 `spring.mail.*` 后使用 `{"to":"a@x.com","from":"monitor@x.com"}`

连续失败次数默认 3 次触发，实例心跳超时默认 45 秒判定离线。

## API 摘要

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/v1/report` | Client / Agent 上报 |
| GET | `/api/v1/overview` | 总览 |
| GET | `/api/v1/instances` | 实例列表 |
| GET/POST | `/api/v1/targets` | 探测目标 |
| GET | `/api/v1/alerts` | 告警列表 |
| GET/POST | `/api/v1/notify-channels` | 通知渠道 |

## 技术栈

Java 11、Spring Boot 2.7、MyBatis-Plus、H2/MySQL、OSHI、Jedis、Eclipse Paho、Vue3、Vite
