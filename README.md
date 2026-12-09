# Watchdog 监控平台

灵活可配置的轻量监控平台，参考 [Phoenix](https://gitee.com/monitoring-platform/phoenix) 四端架构。支持服务器、应用、Nginx / Redis / 数据库 / MQTT 及业务数据状态监控；第三方探测支持 **服务端集中探测** 与 **Agent 就近探测**。

> 运行环境：JDK 11+、Maven 3.8+（UI 构建需 Node.js 18+）  
> License：MIT

## 架构概览

```
业务应用 (watchdog-client) ──上报──┐
主机 Agent (watchdog-agent) ──上报──┼──► watchdog-server ──► watchdog-ui
服务端集中探测 (SERVER 目标) ───────┘
```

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
java -jar target/watchdog-server-0.1.0.jar
```

访问：http://127.0.0.1:8080

使用 MySQL（先执行 `sql/schema.sql`；已有库可补跑 `sql/schema-comments.sql`）：

```bash
# 默认连接 127.0.0.1 / root / root，可用环境变量覆盖
set WATCHDOG_DB_URL=jdbc:mysql://127.0.0.1:3306/watchdog?useUnicode=true&characterEncoding=utf8&serverTimezone=Asia/Shanghai
set WATCHDOG_DB_USER=root
set WATCHDOG_DB_PASS=root

java -jar target/watchdog-server-0.1.0.jar --spring.profiles.active=mysql
```

仓库中的数据库账号、探测示例均为 **本地测试占位**，请勿直接用于生产。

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

编辑 `watchdog-agent/src/main/resources/application.yml` 配置本地探针（示例已注释，均为 `127.0.0.1` 测试值）。

## 业务应用接入（无侵入）

Maven 依赖（需先 `mvn install`）：

```xml
<dependency>
  <groupId>com.watchdog</groupId>
  <artifactId>watchdog-client-spring-boot-starter</artifactId>
  <version>0.1.0</version>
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
  agent-id: agent-demo-01
  probes:
    - type: REDIS
      name: local-redis
      host: 127.0.0.1
      port: 6379
    - type: DATABASE
      name: local-mysql
      jdbc-url: jdbc:mysql://127.0.0.1:3306/demo
      username: demo
      password: demo
    - type: MQTT
      name: local-emqx
      broker-url: tcp://127.0.0.1:1883
    - type: NGINX
      name: local-nginx
      status-url: http://127.0.0.1/nginx_status
    - type: BUSINESS
      name: order-lag
      jdbc-url: jdbc:mysql://127.0.0.1:3306/demo
      username: demo
      password: demo
      sql: "SELECT COUNT(*) AS lag FROM outbox WHERE status=0"
      warn-threshold: 100
      error-threshold: 1000
```

## 服务端集中探测

在 UI「探测目标」中新增目标，将 **探测来源** 设为 `SERVER`，由 watchdog-server 定时主动探测（适合网络可达的远端组件）。

## 告警通知

在 UI「配置」中添加通知渠道：

- **WEBHOOK**：`{"url":"https://oapi.dingtalk.com/robot/send?access_token=YOUR_TOKEN"}`
- **EMAIL**：配置 `WATCHDOG_MAIL_*` / `spring.mail.*` 后使用 `{"to":"ops@example.com","from":"watchdog@example.com"}`

连续失败次数默认 3 次触发，实例心跳超时默认 45 秒判定离线。

## 环境变量（可选）

| 变量 | 说明 | 默认（测试） |
|------|------|--------------|
| `WATCHDOG_DB_URL` | MySQL JDBC URL | `jdbc:mysql://127.0.0.1:3306/watchdog?...` |
| `WATCHDOG_DB_USER` | 数据库用户 | `root` |
| `WATCHDOG_DB_PASS` | 数据库密码 | `root` |
| `WATCHDOG_MAIL_HOST` | SMTP 主机 | 空 |
| `WATCHDOG_MAIL_PORT` | SMTP 端口 | `465` |
| `WATCHDOG_MAIL_USER` | 邮箱账号 | 空 |
| `WATCHDOG_MAIL_PASS` | 邮箱密码 | 空 |

## API 摘要

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/v1/report` | Client / Agent 上报 |
| GET | `/api/v1/overview` | 总览 |
| GET | `/api/v1/instances` | 实例列表 |
| GET/POST | `/api/v1/targets` | 探测目标 |
| GET | `/api/v1/alerts` | 告警列表 |
| GET/POST | `/api/v1/notify-channels` | 通知渠道 |

## 新版 UI（PC + APP + H5）

新版前端与移动端独立成目录，当前使用内置 Mock 数据，可脱离后端独立运行演示完整监控场景。

| 目录 | 技术栈 | 说明 |
|------|--------|------|
| `watchdog-web` | Vue 3 + Vite + Pinia + Tailwind CSS + ECharts | PC 端综合监控平台，含监控中心与配置中心共 20+ 页面 |
| `watchdog-mobile` | Flutter 3 + Provider | APP 端移动运维监控中心，4 个 Tab + 详情滑页 + 底部操作面板；**一套源码同时编译原生 App 与 Web**，界面功能一致 |
| `watchdog-mobile-h5` | Vue 3 + Vite + Tailwind CSS + ECharts | 临时浏览器预览版（本机无 Flutter SDK 时的替代），功能与 Flutter 版对齐；有 SDK 后应以 Flutter Web 为准 |

```bash
# PC 端
cd watchdog-web
npm install
npm run dev        # http://localhost:5173
npm run build      # 产物在 dist/

# APP 端原生（需先安装 Flutter 3.22+ SDK（Dart 3.4+））
cd watchdog-mobile
flutter pub get
flutter run                      # 手机 / 模拟器
flutter build web                # H5，产物在 build/web/
npx serve build/web              # 本地预览 Web 版（或 python -m http.server）

# 临时 H5 预览（无 Flutter SDK 时可用；有 SDK 后应改用 flutter build web）
cd watchdog-mobile-h5
npm install
npm run dev                      # http://localhost:5174
```

> 手机端与 H5 端共用 `watchdog-mobile` 这一套 Flutter 源码，只是运行环境不同（原生 vs 浏览器），界面与功能完全一致。`kIsWeb` 仅用于跳过 Web 上不存在的原生状态栏样式设置。`watchdog-mobile-h5` 是本机未安装 Flutter SDK 时的临时替代预览，待 SDK 就绪后可移除。

> 开发规范参考 [alibaba/open-code-review](https://github.com/alibaba/open-code-review)：源码文件带 SPDX 头、注释只解释「为什么」、LF 换行、提交信息用英文。

## 技术栈

Java 11、Spring Boot 2.7、MyBatis-Plus、H2/MySQL、OSHI、Jedis、Eclipse Paho、Vue3、Vite、Pinia、Flutter

## 开源说明

- 仓库内配置均为本地演示数据，不含生产主机、账号、Token。
- 本地运行产生的 H2 数据目录（`data/`）已加入 `.gitignore`，请勿提交。
- 生产部署请自行更换数据库口令、邮件凭据，并为通知 Webhook 使用独立 Token。

## 联系 / 接私活

有定制开发、部署协助或相关监控需求，欢迎邮件联系：

**15091153@qq.com**
