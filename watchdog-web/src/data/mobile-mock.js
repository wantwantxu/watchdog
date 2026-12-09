// SPDX-License-Identifier: MIT
export const STATUS_CFG = {
      NORMAL:   { label: '正常', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
      WARNING:  { label: '警告', badge: 'bg-amber-50 text-amber-700 border-amber-200',       dot: 'bg-amber-500' },
      CRITICAL: { label: '严重', badge: 'bg-red-50 text-red-700 border-red-200',           dot: 'bg-red-500' },
      UNKNOWN:  { label: '未知', badge: 'bg-slate-100 text-slate-600 border-slate-200',    dot: 'bg-slate-400' }
    }

export const MobileDB = {
      apps: [
        {
          id: 'APP-PAY', name: '统一支付网关', code: 'payment-gateway', group: '资金清算域', env: 'PROD',
          status: 'CRITICAL', cpu: 91.2, mem: 88.6, p99: 2480, avgRt: 412, successRate: 94.85, heartbeat: '1秒前', alerts: 2,
          owner: '李娜', stack: 'Spring Cloud Gateway', ip: '10.24.14.22:8443', enabled: true,
          jvm: { heap: '3.62 / 4.0 GB', oldGen: '88.4%', metaspace: '71.0%', gc: '118次 / 6.42s', threads: '312 / 410', deadlocks: 0 },
          threadPool: { name: 'reactor-http-epoll', active: 119, max: 128, queue: 210, rejected: 14 },
          apis: [
            { method: 'POST', url: '/api/v2/pay/unified-order', qps: '1,420/s', p99: '2,480ms', rate: '94.85%', status: 'CRITICAL' },
            { method: 'POST', url: '/api/v2/pay/refund', qps: '185/s', p99: '310ms', rate: '99.90%', status: 'NORMAL' }
          ],
          deps: ['Nginx 边缘网关 -> 统一支付网关', '统一支付网关 -> MySQL db-pay-master-01 (连接92%)', '统一支付网关 -> 银联/工行渠道 (超时)']
        },
        {
          id: 'APP-ORD', name: '订单核心服务', code: 'order-core-service', group: '交易核心域', env: 'PROD',
          status: 'WARNING', cpu: 78.4, mem: 82.1, p99: 540, avgRt: 148, successRate: 99.12, heartbeat: '2秒前', alerts: 1,
          owner: '张伟', stack: 'Spring Boot 3.2', ip: '10.24.12.101:8080', enabled: true,
          jvm: { heap: '3.28 / 4.0 GB', oldGen: '79.5%', metaspace: '64.2%', gc: '42次 / 1.84s', threads: '142 / 286', deadlocks: 0 },
          threadPool: { name: 'http-nio-8080-exec', active: 138, max: 200, queue: 45, rejected: 0 },
          apis: [
            { method: 'POST', url: '/api/v1/orders/create', qps: '2,890/s', p99: '540ms', rate: '99.12%', status: 'WARNING' },
            { method: 'GET', url: '/api/v1/orders/detail', qps: '5,120/s', p99: '68ms', rate: '99.98%', status: 'NORMAL' }
          ],
          deps: ['订单核心服务 -> PostgreSQL db-order-cluster-01', '订单核心服务 -> Redis Cluster', '订单核心服务 -> Kafka Topic (Lag 48.9k)']
        },
        {
          id: 'APP-DAT', name: '实时数据管道', code: 'realtime-etl-pipeline', group: '大数据平台', env: 'PROD',
          status: 'WARNING', cpu: 64.1, mem: 74.0, p99: 210, avgRt: 95, successRate: 99.60, heartbeat: '2秒前', alerts: 1,
          owner: '周杰', stack: 'Flink / Python Worker', ip: '10.24.20.15:8081', enabled: true,
          jvm: { heap: '5.80 / 8.0 GB', oldGen: '71.2%', metaspace: '62.0%', gc: '28次 / 1.20s', threads: '88 / 220', deadlocks: 0 },
          threadPool: { name: 'flink-source-io', active: 72, max: 96, queue: 19, rejected: 0 },
          apis: [
            { method: 'GET', url: '/api/v1/stats/hourly-settlement', qps: '24/m', p99: '210ms', rate: '100% (数据空)', status: 'WARNING' }
          ],
          deps: ['实时数据管道 -> Kafka CDC Source', '实时数据管道 -> ClickHouse / PostgreSQL']
        },
        {
          id: 'APP-USR', name: '用户中心服务', code: 'user-center-svc', group: '基础中台域', env: 'PROD',
          status: 'NORMAL', cpu: 34.5, mem: 56.2, p99: 58, avgRt: 24, successRate: 99.98, heartbeat: '1秒前', alerts: 0,
          owner: '王强', stack: 'Go 1.22 / gRPC', ip: '10.24.10.45:9090', enabled: true,
          jvm: { heap: '1.12 / 2.0 GB', oldGen: '41.0%', metaspace: '38.5%', gc: '9次 / 0.18s', threads: '18 / 96', deadlocks: 0 },
          threadPool: { name: 'grpc-default-executor', active: 16, max: 128, queue: 0, rejected: 0 },
          apis: [
            { method: 'POST', url: '/api/v1/auth/introspect', qps: '9,410/s', p99: '58ms', rate: '99.98%', status: 'NORMAL' }
          ],
          deps: ['用户中心服务 -> 人大金仓 KingbaseES V8', '用户中心服务 -> Redis Session']
        },
        {
          id: 'APP-INV', name: '库存同步引擎', code: 'inventory-sync', group: '供应链域', env: 'PROD',
          status: 'NORMAL', cpu: 46.8, mem: 61.9, p99: 110, avgRt: 38, successRate: 99.91, heartbeat: '3秒前', alerts: 0,
          owner: '赵敏', stack: 'Spring Boot 3.1', ip: '10.24.16.88:8080', enabled: true,
          jvm: { heap: '2.15 / 4.0 GB', oldGen: '52.3%', metaspace: '55.1%', gc: '16次 / 0.52s', threads: '34 / 164', deadlocks: 0 },
          threadPool: { name: 'stock-lock-executor', active: 31, max: 150, queue: 2, rejected: 0 },
          apis: [
            { method: 'GET', url: '/api/v1/inventory/sku/query', qps: '6,200/s', p99: '110ms', rate: '99.91%', status: 'NORMAL' }
          ],
          deps: ['库存同步引擎 -> Redis 分布式锁', '库存同步引擎 -> RocketMQ 事务消息']
        },
        {
          id: 'APP-RPT', name: '财务报表服务', code: 'finance-report-svc', group: '资金清算域', env: 'STAGING',
          status: 'NORMAL', cpu: 22.0, mem: 45.3, p99: 180, avgRt: 62, successRate: 100.0, heartbeat: '4秒前', alerts: 0,
          owner: '陈默', stack: 'Spring Boot 3.2', ip: '10.25.8.19:8080', enabled: true,
          jvm: { heap: '1.45 / 4.0 GB', oldGen: '36.8%', metaspace: '48.0%', gc: '6次 / 0.21s', threads: '12 / 112', deadlocks: 0 },
          threadPool: { name: 'report-export-pool', active: 4, max: 40, queue: 0, rejected: 0 },
          apis: [
            { method: 'POST', url: '/api/v1/finance/reconcile', qps: '12/m', p99: '180ms', rate: '100.0%', status: 'NORMAL' }
          ],
          deps: ['财务报表服务 -> 达梦 DM8 数据库']
        }
      ],

      servers: [
        { hostname: 'prod-pay-node-01', ip: '10.24.14.22', os: 'Rocky Linux 9.3', status: 'CRITICAL', cpu: 91.2, mem: 88.6, disk: 64.0, load: '14.82' },
        { hostname: 'prod-ord-node-01', ip: '10.24.12.101', os: 'Rocky Linux 9.3', status: 'WARNING', cpu: 78.4, mem: 82.1, disk: 58.2, load: '8.45' },
        { hostname: 'prod-etl-node-01', ip: '10.24.20.15', os: 'Kylin V10 ARM64', status: 'WARNING', cpu: 64.1, mem: 74.0, disk: 81.4, load: '6.90' },
        { hostname: 'prod-usr-node-01', ip: '10.24.10.45', os: 'Ubuntu 22.04 LTS', status: 'NORMAL', cpu: 34.5, mem: 56.2, disk: 41.5, load: '2.10' }
      ],

      databases: [
        {
          id: 'DB-01', name: 'db-pay-master-01', engine: 'MySQL 8.0.36', app: '统一支付网关', status: 'WARNING',
          instConn: '460 / 500', slowSql: '14 条/分', avgSql: '48.6 ms', replLag: '120 ms', lockWaits: '9 / 死锁 1', space: '76.4%',
          poolType: 'HikariCP', poolActive: '92 / 100', poolWait: '324 ms (偏高)', poolPending: '16 线程等待'
        },
        {
          id: 'DB-02', name: 'db-order-cluster-01', engine: 'PostgreSQL 16.2', app: '订单核心服务', status: 'NORMAL',
          instConn: '185 / 400', slowSql: '2 条/分', avgSql: '11.2 ms', replLag: '18 ms', lockWaits: '1 / 死锁 0', space: '62.1%',
          poolType: 'HikariCP', poolActive: '44 / 80', poolWait: '4 ms', poolPending: '0 线程等待'
        },
        {
          id: 'DB-03', name: 'db-dm8-finance-01', engine: '达梦 DM8 DSC', app: '财务报表服务', status: 'NORMAL',
          instConn: '68 / 300', slowSql: '1 条/分', avgSql: '26.4 ms', replLag: '5 ms', lockWaits: '0 / 死锁 0', space: '54.8%',
          poolType: 'Druid', poolActive: '18 / 50', poolWait: '2 ms', poolPending: '0 线程等待'
        }
      ],

      middlewares: [
        { type: 'Redis', name: 'redis-trade-cluster', status: 'WARNING', k1: '命中率 99.42%', k2: '内存 78.5%', k3: '碎片率 1.82 (偏高)' },
        { type: 'Kafka', name: 'kafka-event-bus-prod', status: 'WARNING', k1: '生产 14.2k/s', k2: '消费 12.8k/s', k3: 'Lag 48,920 (堆积)' },
        { type: 'RabbitMQ', name: 'rmq-payment-notify', status: 'NORMAL', k1: 'Ready 1,180', k2: 'Unacked 60', k3: '节点 3/3 正常' },
        { type: 'Nginx', name: 'nginx-ingress-edge', status: 'NORMAL', k1: 'QPS 18,650', k2: '5xx 0.04%', k3: '上游耗时 42ms' }
      ],

      apiProbes: [
        { id: 'PRB-01', name: '统一支付下单接口', method: 'POST', url: '/api/v2/pay/unified-order', rate: '94.85%', p99: '2,480ms', status: 'CRITICAL', assert: 'HTTP 200 & $.code=="0000"' },
        { id: 'PRB-02', name: '小时级清结算接口', method: 'GET', url: '/api/v1/stats/hourly-settlement', rate: '100% (业务空)', p99: '210ms', status: 'WARNING', assert: '$.data.records.length >= 50' },
        { id: 'PRB-03', name: 'OAuth2 令牌校验', method: 'POST', url: '/api/v1/auth/introspect', rate: '99.98%', p99: '58ms', status: 'NORMAL', assert: 'HTTP 200 & $.active==true' }
      ],

      traces: [
        {
          traceId: 'tr-8f92a104c9e24b11', api: 'POST /api/v2/pay/unified-order', status: 'CRITICAL', duration: 2480, time: '11:39:40',
          spans: [
            { svc: 'nginx-ingress', op: 'POST /unified-order', dur: 2480, start: 0, status: 'ERROR', tag: 'http.status=504' },
            { svc: 'payment-gateway', op: 'UnifiedPayController', dur: 2468, start: 6, status: 'ERROR', tag: 'SocketTimeoutException' },
            { svc: 'user-center-svc', op: 'gRPC VerifyToken', dur: 18, start: 14, status: 'OK', tag: 'cache=HIT' },
            { svc: 'db-pay-master-01', op: 'INSERT t_pay_order', dur: 315, start: 42, status: 'WARNING', tag: 'hikari.wait=280ms' },
            { svc: 'icbc-bank-channel', op: 'HTTPS /ebank/precreate', dur: 2105, start: 360, status: 'ERROR', tag: 'Read timed out 2000ms' }
          ]
        },
        {
          traceId: 'tr-3b71d990e4a120c8', api: 'GET /api/v1/stats/hourly-settlement', status: 'WARNING', duration: 86, time: '11:36:15',
          spans: [
            { svc: 'nginx-ingress', op: 'GET /hourly-settlement', dur: 86, start: 0, status: 'OK', tag: 'http.status=200' },
            { svc: 'realtime-etl', op: 'SettlementStatsController', dur: 80, start: 3, status: 'WARNING', tag: 'dq.alert=EMPTY_3X' },
            { svc: 'db-order-cluster', op: 'SELECT dwd_settlement', dur: 64, start: 14, status: 'OK', tag: 'rows_returned=0' }
          ]
        }
      ],

      dqRules: [
        {
          id: 'DQ-001', name: '清结算小时接口数据量非空检测', type: '数据数量异常检测', status: 'CRITICAL',
          target: 'GET /api/v1/stats/hourly-settlement', field: '$.data.records.length',
          techTag: 'HTTP 200 OK', bizConclusion: '连续 3 次返回 0 条记录 (预期 >= 50)',
          desc: 'HTTP 状态码返回 200，但业务数组 records 连续 3 次为空，说明上游 Flink 窗口任务水印停滞。',
          payload: { code: 200, message: 'success', batchId: 'BATCH_20261209_11', data: { totalCount: 0, records: [] } }
        },
        {
          id: 'DQ-002', name: '风控评分数值越界检测', type: '数值范围检测', status: 'WARNING',
          target: 'POST /api/v2/pay/unified-order', field: '$.data.riskScore',
          techTag: 'HTTP 200 OK', bizConclusion: '检测到越界值 riskScore = 150 (区间 0~100)',
          desc: '风控模型输出分值超出 [0, 100] 合法区间，存在权重计算溢出风险。',
          payload: { code: '0000', orderNo: 'ORD2026120988412', data: { riskScore: 150, riskLevel: 'OVERFLOW' } }
        },
        {
          id: 'DQ-003', name: '数仓宽表 dwd_trade_order 更新延迟', type: '数据更新时间检测', status: 'WARNING',
          target: 'PostgreSQL: dwd_trade_order_hourly', field: 'MAX(etl_update_time)',
          techTag: 'SQL Query OK', bizConclusion: '延迟 146 分钟 (阈值 <= 120 分钟)',
          desc: '每小时整点应完成写入，当前最新分区仍停留在 09:00。',
          payload: { table: 'dwd_trade_order_hourly', max_etl_update_time: '2026-12-09 09:04:12', delay_minutes: 146 }
        }
      ],

      alerts: [
        {
          id: 'ALT-9084', title: '统一支付下单接口 P99 响应超时 (>2000ms)', severity: 'CRITICAL',
          app: '统一支付网关', target: 'POST /api/v2/pay/unified-order', count: 18, duration: '14分20秒',
          status: '处理中', assignee: '李娜', time: '11:32',
          timeline: ['11:32 规则 [RUL-01] 首次触发严重告警', '11:35 李娜认领告警：已开启工行渠道降级限流保护', '11:44 聚合新增 6 次超时采样']
        },
        {
          id: 'ALT-9083', title: '清结算接口连续3次返回空数据集 (HTTP 200 业务异常)', severity: 'CRITICAL',
          app: '实时数据管道', target: 'DQ-001 hourly-settlement', count: 3, duration: '10分钟',
          status: '待处理', assignee: '未分派', time: '11:36',
          timeline: ['11:30 第1次检测到 records=[]', '11:35 第2次检测到 records=[]', '11:40 第3次连续命中，触发严重数据质量告警']
        },
        {
          id: 'ALT-9082', title: 'Kafka 消费组 fulfillment-cg 消息堆积 4.89万条', severity: 'WARNING',
          app: '订单核心服务', target: 'Topic: order-fulfillment-events', count: 7, duration: '28分钟',
          status: '待处理', assignee: '张伟', time: '11:18',
          timeline: ['11:18 Consumer Lag 突破 30,000 阈值', '11:41 当前 Lag 升至 48,920']
        },
        {
          id: 'ALT-9081', title: 'MySQL 主库 db-pay-master-01 活跃连接占比 92%', severity: 'WARNING',
          app: '统一支付网关', target: 'db-pay-master-01', count: 11, duration: '33分钟',
          status: '处理中', assignee: '李娜', time: '11:12',
          timeline: ['11:12 活跃连接 460/500，HikariCP 等待 324ms', '11:20 李娜：正在优化账单流水索引']
        },
        {
          id: 'ALT-9076', title: 'Redis 集群内存碎片率超 1.8 阈值', severity: 'WARNING',
          app: '订单核心服务', target: 'redis-trade-cluster', count: 4, duration: '12分钟',
          status: '已恢复', assignee: '张伟', time: '10:40',
          timeline: ['10:40 碎片率 1.82 触发警告', '10:52 内存整理完成，自动恢复正常']
        }
      ],

      integrations: [
        { id: 'INT-01', name: 'K8s 生产 Prometheus', type: 'Prometheus', role: '指标采集源', status: 'NORMAL', latency: '14ms' },
        { id: 'INT-02', name: '主机监控 Zabbix', type: 'Zabbix', role: '硬件/OS采集源', status: 'NORMAL', latency: '22ms' },
        { id: 'INT-03', name: '微服务 SkyWalking', type: 'SkyWalking', role: 'APM调用链采集', status: 'NORMAL', latency: '11ms' },
        { id: 'INT-04', name: 'OpenTelemetry 网关', type: 'OpenTelemetry', role: 'OTLP 统一接收', status: 'NORMAL', latency: '8ms' },
        { id: 'INT-05', name: '自定义业务探针 Agent', type: '自定义Agent', role: 'HTTP/DB/心跳上报', status: 'NORMAL', latency: '19ms' },
        { id: 'INT-06', name: '企业大屏 Grafana', type: 'Grafana', role: '可视化展示外链 (非采集源)', status: 'NORMAL', latency: '外链就绪', isViz: true }
      ],

      channels: [
        { id: 'CH-1', name: '企业微信 SRE 值班群', enabled: true },
        { id: 'CH-2', name: '钉钉交易应急机器人', enabled: true },
        { id: 'CH-3', name: '语音电话 / 短信触达', enabled: true },
        { id: 'CH-4', name: '企业邮箱告警摘要', enabled: true },
        { id: 'CH-5', name: '外部工单 Webhook', enabled: false }
      ],

      auditLogs: [
        { time: '11:35', user: '李娜', text: '认领告警 ALT-9084 并添加降级处置备注' },
        { time: '11:05', user: '张伟', text: '更新规则 [接口P99阈值] 版本 v1.4 -> v1.5' },
        { time: '10:18', user: '陈默', text: '执行 OpenTelemetry 适配器连通性测试' }
      ]
    }
