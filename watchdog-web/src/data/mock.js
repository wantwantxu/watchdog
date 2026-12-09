// SPDX-License-Identifier: MIT
export const STATUS_MAP = {
      NORMAL:   { label: '正常', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500', hex: '#10B981' },
      WARNING:  { label: '警告', badge: 'bg-amber-50 text-amber-700 border-amber-200',       dot: 'bg-amber-500',   hex: '#F59E0B' },
      CRITICAL: { label: '严重', badge: 'bg-red-50 text-red-700 border-red-200',           dot: 'bg-red-500',     hex: '#EF4444' },
      UNKNOWN:  { label: '未知', badge: 'bg-slate-100 text-slate-600 border-slate-200',    dot: 'bg-slate-400',   hex: '#94A3B8' }
    }

export const MockDB = {
      apps: [
        {
          id: 'APP-ORD', name: '订单核心服务', code: 'order-core-service', group: '交易核心域', env: 'PROD',
          status: 'WARNING', cpu: 78.4, mem: 82.1, apiSuccess: 99.12, avgRt: 148, heartbeat: '2秒前', alerts: 2,
          owner: '张伟', type: 'Spring Boot 3.2', address: '10.24.12.101:8080',
          desc: '负责全渠道订单创建、状态机流转、拆单及履约下发',
          tags: ['核心链路', 'Tier-0', 'Java17'],
          jvm: { heapUsed: 3.28, heapMax: 4.0, oldGen: 79.5, metaspace: 64.2, gcCount: 42, gcTime: '1.84s', threads: 286, activeThreads: 142, deadlocks: 0, classes: 18420 },
          threadPool: [
            { name: 'http-nio-8080-exec', core: 50, max: 200, active: 138, queue: 45, queueCap: 500, rejected: 0 },
            { name: 'order-async-worker', core: 16, max: 64, active: 4, queue: 0, queueCap: 1000, rejected: 0 }
          ]
        },
        {
          id: 'APP-PAY', name: '统一支付网关', code: 'payment-gateway', group: '资金清算域', env: 'PROD',
          status: 'CRITICAL', cpu: 91.2, mem: 88.6, apiSuccess: 94.85, avgRt: 412, heartbeat: '1秒前', alerts: 2,
          owner: '李娜', type: 'Spring Cloud Gateway', address: '10.24.14.22:8443',
          desc: '对接微信、支付宝、银联渠道及内部账务扣款路由',
          tags: ['金融级', 'Tier-0', '高并发'],
          jvm: { heapUsed: 3.62, heapMax: 4.0, oldGen: 88.4, metaspace: 71.0, gcCount: 118, gcTime: '6.42s', threads: 410, activeThreads: 312, deadlocks: 0, classes: 21040 },
          threadPool: [
            { name: 'reactor-http-epoll', core: 32, max: 128, active: 119, queue: 210, queueCap: 500, rejected: 14 },
            { name: 'pay-callback-pool', core: 20, max: 80, active: 65, queue: 88, queueCap: 300, rejected: 2 }
          ]
        },
        {
          id: 'APP-USR', name: '用户中心服务', code: 'user-center-svc', group: '基础中台域', env: 'PROD',
          status: 'NORMAL', cpu: 34.5, mem: 56.2, apiSuccess: 99.98, avgRt: 24, heartbeat: '1秒前', alerts: 0,
          owner: '王强', type: 'Go 1.22 / gRPC', address: '10.24.10.45:9090',
          desc: '统一身份认证、SSO令牌签发、会员档案与权限校验',
          tags: ['中台底座', 'Go微服务'],
          jvm: { heapUsed: 1.12, heapMax: 2.0, oldGen: 41.0, metaspace: 38.5, gcCount: 9, gcTime: '0.18s', threads: 96, activeThreads: 18, deadlocks: 0, classes: 9200 },
          threadPool: [
            { name: 'grpc-default-executor', core: 32, max: 128, active: 16, queue: 0, queueCap: 1000, rejected: 0 }
          ]
        },
        {
          id: 'APP-INV', name: '库存同步引擎', code: 'inventory-sync', group: '供应链域', env: 'PROD',
          status: 'NORMAL', cpu: 46.8, mem: 61.9, apiSuccess: 99.91, avgRt: 38, heartbeat: '3秒前', alerts: 0,
          owner: '赵敏', type: 'Spring Boot 3.1', address: '10.24.16.88:8080',
          desc: '多仓库存预占、扣减、分布式锁校验及ERP异步对账',
          tags: ['供应链', 'Redis重度依赖'],
          jvm: { heapUsed: 2.15, heapMax: 4.0, oldGen: 52.3, metaspace: 55.1, gcCount: 16, gcTime: '0.52s', threads: 164, activeThreads: 34, deadlocks: 0, classes: 15600 },
          threadPool: [
            { name: 'stock-lock-executor', core: 40, max: 150, active: 31, queue: 2, queueCap: 500, rejected: 0 }
          ]
        },
        {
          id: 'APP-DAT', name: '实时数据管道', code: 'realtime-etl-pipeline', group: '大数据平台', env: 'PROD',
          status: 'WARNING', cpu: 64.1, mem: 74.0, apiSuccess: 99.60, avgRt: 95, heartbeat: '2秒前', alerts: 1,
          owner: '周杰', type: 'Flink / Python Worker', address: '10.24.20.15:8081',
          desc: 'CDC日志采集、实时指标聚合、数据质量探针与数仓入湖',
          tags: ['数据中台', '质量监控'],
          jvm: { heapUsed: 5.80, heapMax: 8.0, oldGen: 71.2, metaspace: 62.0, gcCount: 28, gcTime: '1.20s', threads: 220, activeThreads: 88, deadlocks: 0, classes: 19800 },
          threadPool: [
            { name: 'flink-source-io', core: 24, max: 96, active: 72, queue: 19, queueCap: 400, rejected: 0 }
          ]
        },
        {
          id: 'APP-RPT', name: '财务报表服务', code: 'finance-report-svc', group: '资金清算域', env: 'STAGING',
          status: 'NORMAL', cpu: 22.0, mem: 45.3, apiSuccess: 100.0, avgRt: 62, heartbeat: '4秒前', alerts: 0,
          owner: '陈默', type: 'Spring Boot 3.2', address: '10.25.8.19:8080',
          desc: '日终资金轧差、清结算报表导出与税务凭证生成',
          tags: ['财务域', '定时任务'],
          jvm: { heapUsed: 1.45, heapMax: 4.0, oldGen: 36.8, metaspace: 48.0, gcCount: 6, gcTime: '0.21s', threads: 112, activeThreads: 12, deadlocks: 0, classes: 14100 },
          threadPool: [
            { name: 'report-export-pool', core: 10, max: 40, active: 4, queue: 0, queueCap: 200, rejected: 0 }
          ]
        }
      ],

      anomalies: [
        {
          id: 'ANM-20261209-01', time: '11:39:42', appId: 'APP-PAY', appName: '统一支付网关',
          target: 'POST /api/v2/pay/unified-order', type: '接口超时', severity: 'CRITICAL',
          summary: '支付下单接口 P99 响应耗时飙升至 2,480ms（阈值 500ms），触发上游线程池排队',
          status: '处理中', traceId: 'tr-8f92a104c9e24b11',
          detail: '上游渠道 bank-channel-icbc TLS握手耗时异常增加，导致 Tomcat/Reactor 工作线程阻塞，已自动触发限流保护。'
        },
        {
          id: 'ANM-20261209-02', time: '11:36:15', appId: 'APP-DAT', appName: '实时数据管道',
          target: 'GET /api/v1/stats/hourly-settlement', type: '数据空白', severity: 'CRITICAL',
          summary: '业务数据质量异常：接口返回 HTTP 200，但连续 3 次返回 records 数组为空 (0条)',
          status: '待处理', traceId: 'tr-3b71d990e4a120c8',
          detail: '技术状态码为 HTTP 200 OK，但数据质量规则 [DQ-001 结算明细非空校验] 检测到 payload.data.records 长度为 0（预期 >= 50 条）。'
        },
        {
          id: 'ANM-20261209-03', time: '11:28:04', appId: 'APP-ORD', appName: '订单核心服务',
          target: 'Kafka Topic: order-fulfillment-events', type: 'MQ消息堆积', severity: 'WARNING',
          summary: 'Consumer Group [fulfillment-cg] 消费滞后 Consumer Lag 达到 48,920 条',
          status: '待处理', traceId: 'tr-6c40e812f1b93d04',
          detail: '订单促销活动期间生产速率提升至 3,200 msg/s，消费者处理速率维持在 1,850 msg/s，预计 18 分钟后积压增加。'
        },
        {
          id: 'ANM-20261209-04', time: '11:15:50', appId: 'APP-PAY', appName: '统一支付网关',
          target: 'MySQL 主库 db-pay-master-01', type: '数据库连接异常', severity: 'WARNING',
          summary: '应用侧 HikariCP 连接池获取连接等待时间超过 320ms，活跃连接占比 92%',
          status: '处理中', traceId: 'tr-1a95b330d7c48e22',
          detail: '数据库实例连接数 460/500，检测到 14 条未走索引的账单流水范围查询慢 SQL。'
        },
        {
          id: 'ANM-20261209-05', time: '10:52:19', appId: 'APP-ORD', appName: '订单核心服务',
          target: 'Redis Cluster redis-trade-02', type: 'Redis连接异常', severity: 'WARNING',
          summary: 'Redis 节点内存碎片率升至 1.82，且发生 3 次百毫秒级 Slowlog 命令 (KEYS/SMEMBERS)',
          status: '已恢复', traceId: 'tr-9e02f441a8b76c55',
          detail: '运维已清理大 Key 并执行内存碎片整理，当前命中率恢复至 99.4%。'
        }
      ],

      servers: [
        { id: 'SRV-01', hostname: 'prod-pay-node-01', ip: '10.24.14.22', os: 'Rocky Linux 9.3 (x86_64)', app: '统一支付网关', status: 'CRITICAL', cpu: 91.2, mem: 88.6, disk: 64.0, load: '14.82, 12.40, 9.15', netIn: '412 Mbps', netOut: '389 Mbps', cores: '32C / 64G' },
        { id: 'SRV-02', hostname: 'prod-ord-node-01', ip: '10.24.12.101', os: 'Rocky Linux 9.3 (x86_64)', app: '订单核心服务', status: 'WARNING', cpu: 78.4, mem: 82.1, disk: 58.2, load: '8.45, 7.90, 6.80', netIn: '285 Mbps', netOut: '310 Mbps', cores: '16C / 32G' },
        { id: 'SRV-03', hostname: 'prod-usr-node-01', ip: '10.24.10.45', os: 'Ubuntu 22.04 LTS', app: '用户中心服务', status: 'NORMAL', cpu: 34.5, mem: 56.2, disk: 41.5, load: '2.10, 2.05, 1.98', netIn: '124 Mbps', netOut: '140 Mbps', cores: '16C / 32G' },
        { id: 'SRV-04', hostname: 'prod-inv-node-01', ip: '10.24.16.88', os: 'Rocky Linux 9.3 (x86_64)', app: '库存同步引擎', status: 'NORMAL', cpu: 46.8, mem: 61.9, disk: 49.0, load: '3.40, 3.12, 2.95', netIn: '198 Mbps', netOut: '176 Mbps', cores: '16C / 32G' },
        { id: 'SRV-05', hostname: 'prod-etl-node-01', ip: '10.24.20.15', os: 'Kylin Linux V10 (ARM64)', app: '实时数据管道', status: 'WARNING', cpu: 64.1, mem: 74.0, disk: 81.4, load: '6.90, 6.45, 5.88', netIn: '640 Mbps', netOut: '520 Mbps', cores: '32C / 128G' }
      ],

      databases: [
        {
          id: 'DB-01', name: 'db-pay-master-01', engine: 'MySQL 8.0.36', app: '统一支付网关', status: 'WARNING',
          // 实例侧指标
          instance: { activeConn: 460, maxConn: 500, idleConn: 40, slowSql: 14, avgSqlMs: 48.6, failRate: '0.18%', tps: 2450, rollbackRate: '0.4%', lockWaits: 9, deadlocks: 1, replLagMs: 120, spaceUsedPct: 76.4, spaceTotal: '2.0 TB' },
          // 应用连接池侧指标
          pool: { poolType: 'HikariCP', active: 92, idle: 8, max: 100, pendingThreads: 16, avgWaitMs: 324, leakSuspects: 1 }
        },
        {
          id: 'DB-02', name: 'db-order-cluster-01', engine: 'PostgreSQL 16.2', app: '订单核心服务', status: 'NORMAL',
          instance: { activeConn: 185, maxConn: 400, idleConn: 215, slowSql: 2, avgSqlMs: 11.2, failRate: '0.01%', tps: 3820, rollbackRate: '0.1%', lockWaits: 1, deadlocks: 0, replLagMs: 18, spaceUsedPct: 62.1, spaceTotal: '4.0 TB' },
          pool: { poolType: 'HikariCP', active: 44, idle: 36, max: 80, pendingThreads: 0, avgWaitMs: 4, leakSuspects: 0 }
        },
        {
          id: 'DB-03', name: 'db-dm8-finance-01', engine: '达梦 DM8 (DSC集群)', app: '财务报表服务', status: 'NORMAL',
          instance: { activeConn: 68, maxConn: 300, idleConn: 232, slowSql: 1, avgSqlMs: 26.4, failRate: '0.00%', tps: 640, rollbackRate: '0.0%', lockWaits: 0, deadlocks: 0, replLagMs: 5, spaceUsedPct: 54.8, spaceTotal: '1.5 TB' },
          pool: { poolType: 'Druid', active: 18, idle: 22, max: 50, pendingThreads: 0, avgWaitMs: 2, leakSuspects: 0 }
        },
        {
          id: 'DB-04', name: 'db-kingbase-user-01', engine: '人大金仓 KingbaseES V8', app: '用户中心服务', status: 'NORMAL',
          instance: { activeConn: 112, maxConn: 300, idleConn: 188, slowSql: 0, avgSqlMs: 6.8, failRate: '0.00%', tps: 4120, rollbackRate: '0.0%', lockWaits: 0, deadlocks: 0, replLagMs: 8, spaceUsedPct: 48.2, spaceTotal: '1.0 TB' },
          pool: { poolType: 'pgxpool (Go)', active: 35, idle: 45, max: 80, pendingThreads: 0, avgWaitMs: 1, leakSuspects: 0 }
        },
        {
          id: 'DB-05', name: 'db-oracle-erp-legacy', engine: 'Oracle 19c RAC', app: '库存同步引擎', status: 'NORMAL',
          instance: { activeConn: 140, maxConn: 350, idleConn: 210, slowSql: 3, avgSqlMs: 19.5, failRate: '0.02%', tps: 1290, rollbackRate: '0.2%', lockWaits: 2, deadlocks: 0, replLagMs: 0, spaceUsedPct: 81.0, spaceTotal: '3.0 TB' },
          pool: { poolType: 'HikariCP', active: 32, idle: 28, max: 60, pendingThreads: 0, avgWaitMs: 6, leakSuspects: 0 }
        }
      ],

      middlewares: [
        { id: 'MW-01', type: 'Redis', name: 'redis-trade-cluster', app: '订单核心服务', status: 'WARNING', metrics: { '连接状态': '在线 (6节点)', '内存使用率': '78.5% (25.1G/32G)', '当前连接数': '1,840', '缓存命中率': '99.42%', '过期Key/s': '420', '总Key数量': '1,482万', '慢命令数': '3', '主从延迟': '1ms', '内存碎片率': '1.82 (偏高)' } },
        { id: 'MW-02', type: 'Kafka', name: 'kafka-event-bus-prod', app: '订单核心服务', status: 'WARNING', metrics: { 'Broker状态': '5/5 在线', 'Topic数量': '86', '消费者组': '42', '生产速率': '14,200 msg/s', '消费速率': '12,850 msg/s', 'Consumer Lag': '48,920 (告警)', '离线分区': '0', 'ISR同步率': '100%' } },
        { id: 'MW-03', type: 'RabbitMQ', name: 'rmq-payment-notify', app: '统一支付网关', status: 'NORMAL', metrics: { '节点状态': '3/3 Running', 'Queue数量': '34', '消息总数': '1,240', 'Ready消息': '1,180', 'Unacked消息': '60', '消费速率': '890 msg/s', '活跃连接数': '312' } },
        { id: 'MW-04', type: 'Nginx', name: 'nginx-ingress-edge', app: '全站接入网关', status: 'NORMAL', metrics: { '活跃连接': '8,420', '每秒请求 QPS': '18,650', '5xx错误率': '0.04%', '上游平均耗时': '42ms', '带宽吞吐': '1.42 Gbps', 'Worker进程': '32/32 正常' } },
        { id: 'MW-05', type: 'RocketMQ', name: 'rocketmq-tx-cluster', app: '库存同步引擎', status: 'NORMAL', metrics: { 'Broker集群': '2主2从正常', '事务消息TPS': '3,410', '消费堆积量': '128', '半消息回查次数': '4/min', '磁盘使用率': '44%' } },
        { id: 'MW-06', type: 'Elasticsearch', name: 'es-log-trace-cluster', app: '全链路日志检索', status: 'NORMAL', metrics: { '集群健康': 'GREEN', '节点数': '9 (6 Data)', '索引文档数': '48.2亿', '写入速率': '42,000 doc/s', '查询平均耗时': '28ms', 'JVM堆内存': '62%' } },
        { id: 'MW-07', type: 'Zookeeper', name: 'zk-registry-ensemble', app: '基础注册中心', status: 'NORMAL', metrics: { '集群模式': '1 Leader / 2 Follower', '活跃会话数': '1,420', 'ZNode数量': '84,500', '平均延迟': '1.2ms', '未处理请求': '0' } }
      ],

      apis: [
        { id: 'API-01', name: '统一支付下单接口', method: 'POST', url: '/api/v2/pay/unified-order', app: '统一支付网关', total: 482910, success: 458040, fail: 24870, successRate: 94.85, avgRt: 412, p95: 1180, p99: 2480, timeouts: 4120, status: 'CRITICAL', httpCodes: '200: 96.2%, 502: 2.1%, 504: 1.7%', bizCodes: '0000: 94.85%, PAY_TIMEOUT: 3.8%, CHANNEL_BUSY: 1.35%' },
        { id: 'API-02', name: '创建交易订单接口', method: 'POST', url: '/api/v1/orders/create', app: '订单核心服务', total: 892400, success: 884546, fail: 7854, successRate: 99.12, avgRt: 148, p95: 320, p99: 540, timeouts: 310, status: 'WARNING', httpCodes: '200: 99.5%, 500: 0.5%', bizCodes: '0000: 99.12%, STOCK_LOCK_RETRY: 0.88%' },
        { id: 'API-03', name: '小时级清结算数据接口', method: 'GET', url: '/api/v1/stats/hourly-settlement', app: '实时数据管道', total: 1440, success: 1440, fail: 0, successRate: 100.0, avgRt: 86, p95: 140, p99: 210, timeouts: 0, status: 'WARNING', httpCodes: '200: 100% (注: 数据质量异常)', bizCodes: '0000: 100% (连续3次返回空数组)' },
        { id: 'API-04', name: 'OAuth2 令牌校验接口', method: 'POST', url: '/api/v1/auth/introspect', app: '用户中心服务', total: 3420100, success: 3419415, fail: 685, successRate: 99.98, avgRt: 18, p95: 34, p99: 58, timeouts: 12, status: 'NORMAL', httpCodes: '200: 99.98%, 401: 0.02%', bizCodes: '0000: 99.98%' },
        { id: 'API-05', name: 'SKU实时可用库存查询', method: 'GET', url: '/api/v1/inventory/sku/query', app: '库存同步引擎', total: 2190400, success: 2188428, fail: 1972, successRate: 99.91, avgRt: 29, p95: 62, p99: 110, timeouts: 45, status: 'NORMAL', httpCodes: '200: 99.91%, 429: 0.09%', bizCodes: '0000: 99.91%' }
      ],

      dqRules: [
        {
          id: 'DQ-001', name: '清结算小时接口数据量非空检测', ruleType: '数据数量异常检测', target: 'GET /api/v1/stats/hourly-settlement',
          field: '$.data.records.length', condition: '连续 3 次 == 0 (预期 >= 50)', severity: 'CRITICAL', cycle: '每5分钟', enabled: true, status: 'CRITICAL',
          lastCheck: '11:40:00', techStatus: 'HTTP 200 OK', bizStatus: '连续3次返回0条记录',
          rawPayload: {
            code: 200,
            message: "success",
            timestamp: "2026-12-09T11:40:00+08:00",
            batchId: "BATCH_20261209_11",
            data: {
              totalCount: 0,
              records: []
            }
          },
          anomalyField: 'data.records (Array length = 0, Expected >= 50)',
          ruleDesc: '监控核心清结算聚合接口返回条数。即使 HTTP 状态码返回 200，若业务数组连续 3 次返回 0 条，说明上游 Flink 窗口任务可能出现水印停滞或分区无数据。',
          history: [
            { time: '11:40:00', value: '0 条 (HTTP 200)', result: '触发严重告警 (第3次)' },
            { time: '11:35:00', value: '0 条 (HTTP 200)', result: '异常计数 +1 (第2次)' },
            { time: '11:30:00', value: '0 条 (HTTP 200)', result: '异常计数 +1 (第1次)' },
            { time: '11:25:00', value: '142 条 (HTTP 200)', result: '校验通过' }
          ]
        },
        {
          id: 'DQ-002', name: '风控评分返回数值越界检测', ruleType: '数值范围检测', target: 'POST /api/v2/pay/unified-order',
          field: '$.data.riskScore', condition: '值不在 [0, 100] 区间内', severity: 'WARNING', cycle: '每1分钟', enabled: true, status: 'WARNING',
          lastCheck: '11:41:00', techStatus: 'HTTP 200 OK', bizStatus: '检测到异常值 riskScore = 150',
          rawPayload: {
            code: "0000",
            orderNo: "ORD2026120988412",
            data: {
              riskScore: 150,
              riskLevel: "UNKNOWN_OVERFLOW",
              currency: "CNY",
              amount: 299.00
            }
          },
          anomalyField: 'data.riskScore = 150 (Valid Range: 0 ~ 100)',
          ruleDesc: '风控引擎输出评分标准区间为 0~100，若返回 150 等越界数值说明特征工程权重计算溢出，可能导致正常支付订单被误拦截。',
          history: [
            { time: '11:41:00', value: 'riskScore = 150', result: '越界异常' },
            { time: '11:38:00', value: 'riskScore = 150', result: '越界异常' },
            { time: '11:30:00', value: 'riskScore = 24', result: '校验通过' }
          ]
        },
        {
          id: 'DQ-003', name: '数仓宽表 dwd_trade_order 更新延迟检测', ruleType: '数据更新时间检测', target: 'PostgreSQL: dwd_trade_order_hourly',
          field: 'MAX(etl_update_time)', condition: '延迟 > 120 分钟 (每小时应更新)', severity: 'WARNING', cycle: '每15分钟', enabled: true, status: 'WARNING',
          lastCheck: '11:30:00', techStatus: 'SQL Query OK (12ms)', bizStatus: '最新分区停留在 09:00 (延迟150分钟)',
          rawPayload: {
            table_name: "dwd_trade_order_hourly",
            latest_partition: "2026120909",
            max_etl_update_time: "2026-12-09 09:04:12",
            current_check_time: "2026-12-09 11:30:00",
            delay_minutes: 146
          },
          anomalyField: 'max_etl_update_time = 2026-12-09 09:04:12 (延迟 146 分钟 > 阈值 120 分钟)',
          ruleDesc: '该表正常每小时整点后 5 分钟内完成增量写入，超过 2 小时未更新判定为数据延迟。',
          history: [
            { time: '11:30:00', value: '延迟 146 分钟', result: '触发延迟告警' },
            { time: '10:30:00', value: '延迟 86 分钟', result: '正常观察' }
          ]
        },
        {
          id: 'DQ-004', name: '用户实名字段必填与空白字符串检测', ruleType: '空白字符串检测', target: 'Kafka: user-kyc-verified',
          field: '$.payload.idCardMask', condition: '非空且 trim(val) != ""', severity: 'NORMAL', cycle: '实时流检测', enabled: true, status: 'NORMAL',
          lastCheck: '11:41:55', techStatus: 'Kafka Consumer OK', bizStatus: '近1小时 12,480 条全部合规',
          rawPayload: { userId: "U992814", idCardMask: "4403**********123X", verifyStatus: "PASSED" },
          anomalyField: '无异常字段',
          ruleDesc: '防止上游传回纯空格或空字符串绕过非空校验。',
          history: [{ time: '11:41:55', value: '合格率 100%', result: '校验通过' }]
        },
        {
          id: 'DQ-005', name: '订单金额与明细汇总一致性校验', ruleType: '数据一致性检测', target: 'MySQL: t_order_main vs t_order_item',
          field: 'SUM(item.amount) == main.total_amount', condition: '差额绝对值 <= 0.01', severity: 'NORMAL', cycle: '每10分钟', enabled: true, status: 'NORMAL',
          lastCheck: '11:40:00', techStatus: 'SQL Query OK', bizStatus: '抽样 5,000 笔订单金额 100% 一致',
          rawPayload: { checkedOrders: 5000, diffCount: 0, maxDiff: 0.00 },
          anomalyField: '无异常字段',
          ruleDesc: '校验主订单表总金额与子订单商品明细金额之和是否一致。',
          history: [{ time: '11:40:00', value: '0 笔差异', result: '校验通过' }]
        }
      ],

      traces: [
        {
          traceId: 'tr-8f92a104c9e24b11', app: '统一支付网关', api: 'POST /api/v2/pay/unified-order',
          status: 'CRITICAL', duration: 2480, startTime: '11:39:40.112', spansCount: 6,
          spans: [
            { id: 'sp-1', parent: null, service: 'nginx-ingress-edge', op: 'POST /api/v2/pay/unified-order', type: 'HTTP', start: 0, dur: 2480, status: 'ERROR', tags: 'http.status=504, client.ip=112.94.18.4' },
            { id: 'sp-2', parent: 'sp-1', service: 'payment-gateway', op: 'UnifiedPayController.createOrder', type: 'APP', start: 6, dur: 2468, status: 'ERROR', tags: 'thread=reactor-http-epoll-14, exception=SocketTimeoutException' },
            { id: 'sp-3', parent: 'sp-2', service: 'user-center-svc', op: 'gRPC AuthService/VerifyToken', type: 'RPC', start: 14, dur: 18, status: 'OK', tags: 'user.id=U884120, cache=HIT' },
            { id: 'sp-4', parent: 'sp-2', service: 'redis-trade-cluster', op: 'SETNX pay:lock:ORD2026120988412', type: 'REDIS', start: 35, dur: 4, status: 'OK', tags: 'db=0, ttl=30s' },
            { id: 'sp-5', parent: 'sp-2', service: 'db-pay-master-01', op: 'INSERT INTO t_pay_order ...', type: 'DB', start: 42, dur: 315, status: 'WARNING', tags: 'hikari.wait=280ms, rows=1' },
            { id: 'sp-6', parent: 'sp-2', service: 'icbc-bank-channel', op: 'HTTPS POST /ebank/pay/precreate', type: 'HTTP', start: 360, dur: 2105, status: 'ERROR', tags: 'error=Read timed out after 2000ms' }
          ]
        },
        {
          traceId: 'tr-3b71d990e4a120c8', app: '实时数据管道', api: 'GET /api/v1/stats/hourly-settlement',
          status: 'WARNING', duration: 86, startTime: '11:36:15.402', spansCount: 4,
          spans: [
            { id: 'sp-1', parent: null, service: 'nginx-ingress-edge', op: 'GET /api/v1/stats/hourly-settlement', type: 'HTTP', start: 0, dur: 86, status: 'OK', tags: 'http.status=200' },
            { id: 'sp-2', parent: 'sp-1', service: 'realtime-etl-pipeline', op: 'SettlementStatsController.queryHourly', type: 'APP', start: 3, dur: 80, status: 'WARNING', tags: 'dq.alert=EMPTY_RECORDS_3X' },
            { id: 'sp-3', parent: 'sp-2', service: 'redis-trade-cluster', op: 'GET stats:settlement:2026120911', type: 'REDIS', start: 8, dur: 3, status: 'OK', tags: 'result=nil (Cache Miss)' },
            { id: 'sp-4', parent: 'sp-2', service: 'db-order-cluster-01', op: 'SELECT * FROM dwd_settlement WHERE hour=11', type: 'DB', start: 14, dur: 64, status: 'OK', tags: 'rows_returned=0' }
          ]
        },
        {
          traceId: 'tr-5a19c882d0f41e77', app: '订单核心服务', api: 'POST /api/v1/orders/create',
          status: 'NORMAL', duration: 132, startTime: '11:40:12.885', spansCount: 5,
          spans: [
            { id: 'sp-1', parent: null, service: 'nginx-ingress-edge', op: 'POST /api/v1/orders/create', type: 'HTTP', start: 0, dur: 132, status: 'OK', tags: 'http.status=200' },
            { id: 'sp-2', parent: 'sp-1', service: 'order-core-service', op: 'OrderService.submitOrder', type: 'APP', start: 4, dur: 125, status: 'OK', tags: 'orderNo=ORD2026120999102' },
            { id: 'sp-3', parent: 'sp-2', service: 'inventory-sync', op: 'POST /api/v1/inventory/deduct', type: 'HTTP', start: 12, dur: 38, status: 'OK', tags: 'sku=SKU-9021, qty=2' },
            { id: 'sp-4', parent: 'sp-2', service: 'db-order-cluster-01', op: 'INSERT INTO t_order_main ...', type: 'DB', start: 54, dur: 48, status: 'OK', tags: 'tx=COMMIT' },
            { id: 'sp-5', parent: 'sp-2', service: 'kafka-event-bus-prod', op: 'Producer.send(order-fulfillment-events)', type: 'MQ', start: 105, dur: 19, status: 'OK', tags: 'partition=3, offset=9841204' }
          ]
        }
      ],

      alerts: [
        { id: 'ALT-9084', title: '统一支付网关下单接口 P99 响应超时 (>2000ms)', severity: 'CRITICAL', app: '统一支付网关', target: 'POST /api/v2/pay/unified-order', triggerTime: '11:32:10', lastTime: '11:41:30', duration: '9分20秒', count: 18, status: '处理中', assignee: '李娜', notes: ['11:35 李娜: 已联系银联通道值班人员排查专线抖动，临时调高超时阈值并开启降级熔断。'] },
        { id: 'ALT-9083', title: '清结算小时接口连续3次返回空数据集 (HTTP 200 业务异常)', severity: 'CRITICAL', app: '实时数据管道', target: 'DQ-001 /api/v1/stats/hourly-settlement', triggerTime: '11:30:00', lastTime: '11:40:00', duration: '10分钟', count: 3, status: '待处理', assignee: '未分派', notes: [] },
        { id: 'ALT-9082', title: 'Kafka 消费组 fulfillment-cg 消息堆积超 4.8 万条', severity: 'WARNING', app: '订单核心服务', target: 'Topic: order-fulfillment-events', triggerTime: '11:18:05', lastTime: '11:41:00', duration: '22分55秒', count: 7, status: '待处理', assignee: '张伟', notes: [] },
        { id: 'ALT-9081', title: 'MySQL 主库 db-pay-master-01 活跃连接数占比达 92%', severity: 'WARNING', app: '统一支付网关', target: 'db-pay-master-01', triggerTime: '11:12:40', lastTime: '11:39:10', duration: '26分30秒', count: 11, status: '处理中', assignee: '李娜', notes: ['11:20 李娜: 正在定位慢查询 SQL_ID=8821a。'] },
        { id: 'ALT-9080', title: '风控评分接口返回越界数值 riskScore=150', severity: 'WARNING', app: '统一支付网关', target: 'DQ-002 riskScore', triggerTime: '11:38:00', lastTime: '11:41:00', duration: '3分钟', count: 2, status: '待处理', assignee: '未分派', notes: [] },
        { id: 'ALT-9076', title: 'Redis 集群节点内存碎片率超过 1.8 阈值', severity: 'WARNING', app: '订单核心服务', target: 'redis-trade-cluster', triggerTime: '10:40:00', lastTime: '10:52:19', duration: '12分19秒', count: 4, status: '已恢复', assignee: '张伟', notes: ['10:52 系统自动恢复: 碎片率已降至 1.24。'] }
      ],

      events: [
        { time: '11:39:42', type: '接口熔断降级', app: '统一支付网关', level: 'CRITICAL', desc: '触发 Sentinel 慢调用比例熔断规则，对 icbc-bank-channel 开启 30s 半开保护' },
        { time: '11:36:15', type: '数据质量阻断', app: '实时数据管道', level: 'CRITICAL', desc: '规则 DQ-001 连续3次触发，自动阻断下游自动打款任务防止空账单下发' },
        { time: '11:28:04', type: '消费者组扩容建议', app: '订单核心服务', level: 'WARNING', desc: '检测到 Topic order-fulfillment-events 堆积增长，建议将消费者副本由 4 扩容至 8' },
        { time: '11:05:00', type: '配置变更发布', app: '订单核心服务', level: 'NORMAL', desc: '运维人员 [张伟] 更新了监控规则 [订单超时阈值] 版本 v1.4 -> v1.5' },
        { time: '10:52:19', type: '告警自动恢复', app: '订单核心服务', level: 'NORMAL', desc: '告警 ALT-9076 (Redis内存碎片率过高) 连续3个周期恢复正常，状态变更为已恢复' }
      ],

      integrations: [
        { id: 'INT-01', name: 'K8s 生产集群 Prometheus', type: 'Prometheus', role: '指标采集源', url: 'http://prometheus-k8s.ops.internal:9090', auth: 'Bearer Token', token: 'prom_live_****91a8', mode: 'PromQL 联邦拉取', cycle: '15秒', status: 'NORMAL', lastSync: '3秒前' },
        { id: 'INT-02', name: '物理机与传统虚机 Zabbix', type: 'Zabbix', role: '主机/硬件采集源', url: 'http://zabbix-server.ops.internal/api_jsonrpc.php', auth: 'API Token', token: 'zbx_****44c2', mode: 'JSON-RPC 轮询', cycle: '30秒', status: 'NORMAL', lastSync: '12秒前' },
        { id: 'INT-03', name: '企业级大屏 Grafana 实例', type: 'Grafana', role: '可视化展示外链 (非采集源)', url: 'https://grafana.ops.internal', auth: 'Service Account', token: 'glsa_****77e1', mode: '仪表盘跳转与Iframe嵌入', cycle: '按需展示', status: 'NORMAL', lastSync: '可视化就绪', isVisualizationOnly: true },
        { id: 'INT-04', name: '微服务全链路 SkyWalking OAP', type: 'SkyWalking', role: 'APM 与调用链采集源', url: 'http://skywalking-oap.ops.internal:12800/graphql', auth: 'Basic Auth', token: 'sw_admin:******', mode: 'GraphQL / gRPC 推送', cycle: '10秒', status: 'NORMAL', lastSync: '2秒前' },
        { id: 'INT-05', name: '云原生 OpenTelemetry Collector', type: 'OpenTelemetry', role: 'Trace/Metric/Log 统一网关', url: 'grpc://otel-collector.ops.internal:4317', auth: 'mTLS 证书', token: 'cert_sha256:88f1...a9', mode: 'OTLP gRPC 实时接收', cycle: '实时流', status: 'NORMAL', lastSync: '1秒前' },
        { id: 'INT-06', name: '财务历史账务自定义探针 API', type: '自定义HTTP API', role: '业务数据质量采集源', url: 'https://finance-api.internal/ops/health-metrics', auth: 'HMAC-SHA256', token: 'ak_fin_****30b9', mode: '定时 HTTP GET 探测', cycle: '1分钟', status: 'WARNING', lastSync: '45秒前 (偶发延迟)' }
      ],

      dataSources: [
        { id: 'DS-01', name: '支付中心 MySQL 主库', category: '关系型数据库', subType: 'MySQL 8.0', host: '10.24.14.10:3306', user: 'opswatch_ro', secret: 'Pwd#Pay9928!xA', status: 'NORMAL' },
        { id: 'DS-02', name: '交易核心 Redis 集群', category: '缓存中间件', subType: 'Redis Cluster 7.0', host: '10.24.12.201:6379', user: 'default', secret: 'Rds@Trade#2026', status: 'NORMAL' },
        { id: 'DS-03', name: '财务达梦 DM8 数据库', category: '国产数据库', subType: 'DM8 Enterprise', host: '10.25.8.30:5236', user: 'SYSDBA_MON', secret: 'Dm8$FinSecure88', status: 'NORMAL' },
        { id: 'DS-04', name: '清结算业务 HTTP 接口源', category: 'HTTP 探测源', subType: 'HTTPS / JSON', host: 'https://etl-gw.internal', user: 'Bearer', secret: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.****', status: 'NORMAL' }
      ],

      tasks: [
        { id: 'TSK-101', name: '支付下单接口全链路拨测任务', type: 'HTTP接口拨测', target: 'POST /api/v2/pay/unified-order', cycle: '每 30 秒', timeout: '3000ms', retry: 2, priority: 'P0 (最高)', enabled: true, lastRun: '11:41:30', lastResult: '超时 (2480ms)' },
        { id: 'TSK-102', name: '清结算小时数据空值与条数巡检', type: '数据质量探测', target: 'GET /api/v1/stats/hourly-settlement', cycle: '每 5 分钟', timeout: '5000ms', retry: 1, priority: 'P0 (最高)', enabled: true, lastRun: '11:40:00', lastResult: '异常 (0条记录)' },
        { id: 'TSK-103', name: 'MySQL 主从同步延迟与死锁采集', type: '数据库探针', target: 'db-pay-master-01', cycle: '每 15 秒', timeout: '2000ms', retry: 1, priority: 'P1 (高)', enabled: true, lastRun: '11:41:45', lastResult: '成功 (延迟120ms)' },
        { id: 'TSK-104', name: 'Kafka 消费组 Lag 定时快照', type: '中间件采集', target: 'kafka-event-bus-prod', cycle: '每 1 分钟', timeout: '5000ms', retry: 2, priority: 'P1 (高)', enabled: true, lastRun: '11:41:00', lastResult: '成功 (Lag 48920)' }
      ],

      rules: [
        { id: 'RUL-01', name: '核心接口 P99 响应时间阈值规则', type: '接口响应时间规则', metric: 'http_request_duration_p99 > 500ms', duration: '连续 2 个周期', severity: 'CRITICAL', version: 'v1.5', enabled: true },
        { id: 'RUL-02', name: '业务接口返回数据量连续为空检测', type: '数据质量规则', metric: 'json_path($.data.records.length) == 0', duration: '连续 3 次执行', severity: 'CRITICAL', version: 'v1.2', enabled: true },
        { id: 'RUL-03', name: '应用 JVM OldGen 内存泄漏预警', type: '指标阈值规则', metric: 'jvm_memory_old_gen_usage_pct > 85%', duration: '持续 5 分钟', severity: 'WARNING', version: 'v2.0', enabled: true },
        { id: 'RUL-04', name: '微服务实例心跳失联宕机检测', type: '心跳超时规则', metric: 'up == 0 or heartbeat_delay > 15s', duration: '连续 2 次探测', severity: 'CRITICAL', version: 'v1.0', enabled: true },
        { id: 'RUL-05', name: '小时级数仓表更新延迟检测', type: '数据延迟规则', metric: 'now() - max(etl_update_time) > 120m', duration: '立即触发', severity: 'WARNING', version: 'v1.1', enabled: true }
      ],

      policies: [
        { id: 'POL-01', name: '核心交易域 P0/严重告警即时触达策略', scope: '交易核心域 / 资金清算域 (PROD)', severity: '严重 (CRITICAL)', channels: ['企业微信', '电话/短信', 'Webhook'], repeatInterval: '10分钟', escalation: '15分钟未认领自动升级至技术总监', quietHours: '无 (7x24小时全天候)' },
        { id: 'POL-02', name: '生产环境一般警告聚合通知策略', scope: '全部应用 (PROD)', severity: '警告 (WARNING)', channels: ['企业微信', '钉钉机器人', '邮件'], repeatInterval: '30分钟', escalation: '60分钟未处理升级至值班组长', quietHours: '23:00 - 07:30 (非核心静默)' },
        { id: 'POL-03', name: '测试与开发环境静默汇总策略', scope: '全部应用 (STAGING / DEV)', severity: '全部级别', channels: ['邮件'], repeatInterval: '2小时', escalation: '不升级', quietHours: '19:00 - 09:00' }
      ]
    }

export const NAV_CONFIG = {
      monitor: [
        { id: 'overview', label: '综合监控', icon: 'layout-dashboard', badge: null },
        { id: 'apps', label: '应用监控', icon: 'box', badge: '6' },
        { id: 'servers', label: '服务器监控', icon: 'server', badge: null },
        { id: 'databases', label: '数据库监控', icon: 'database', badge: null },
        { id: 'middlewares', label: '中间件监控', icon: 'cpu', badge: null },
        { id: 'apis', label: '接口监控', icon: 'globe', badge: null },
        { id: 'data-quality', label: '数据质量', icon: 'shield-check', badge: '2', badgeColor: 'bg-red-100 text-red-700' },
        { id: 'tracing', label: '链路追踪', icon: 'git-fork', badge: null },
        { id: 'alerts', label: '告警中心', icon: 'bell-ring', badge: '5', badgeColor: 'bg-red-500 text-white' },
        { id: 'events', label: '事件中心', icon: 'history', badge: null }
      ],
      config: [
        { id: 'cfg-apps', label: '应用管理', icon: 'layers', badge: null },
        { id: 'cfg-integrations', label: '监控接入', icon: 'plug-zap', badge: '6' },
        { id: 'cfg-datasources', label: '数据源管理', icon: 'hard-drive', badge: null },
        { id: 'cfg-targets', label: '监控对象管理', icon: 'crosshair', badge: null },
        { id: 'cfg-apis', label: '接口配置', icon: 'webhook', badge: null },
        { id: 'cfg-tasks', label: '监控任务', icon: 'clock', badge: null },
        { id: 'cfg-rules', label: '监控规则', icon: 'scale', badge: null },
        { id: 'cfg-policies', label: '告警策略', icon: 'siren', badge: null },
        { id: 'cfg-channels', label: '通知管理', icon: 'send', badge: null },
        { id: 'cfg-users', label: '用户权限', icon: 'users', badge: null },
        { id: 'cfg-logs', label: '操作日志', icon: 'file-clock', badge: null }
      ]
    }
