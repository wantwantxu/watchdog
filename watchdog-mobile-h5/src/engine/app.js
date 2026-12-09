// SPDX-License-Identifier: MIT
// Mobile H5 engine: the reference prototype logic kept intact so the browser
// preview behaves identically to the Flutter screen set.
import * as echarts from 'echarts'
import { createIcons, icons } from 'lucide'

const lucide = { createIcons: () => createIcons({ icons }) }


    /*************************************************************************
     * 1. UNIFIED MOBILE TELEMETRY & ENTERPRISE MOCK DATA SERVICE
     *************************************************************************/
    const STATUS_CFG = {
      NORMAL:   { label: '正常', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
      WARNING:  { label: '警告', badge: 'bg-amber-50 text-amber-700 border-amber-200',       dot: 'bg-amber-500' },
      CRITICAL: { label: '严重', badge: 'bg-red-50 text-red-700 border-red-200',           dot: 'bg-red-500' },
      UNKNOWN:  { label: '未知', badge: 'bg-slate-100 text-slate-600 border-slate-200',    dot: 'bg-slate-400' }
    };

    const MobileDB = {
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
    };

    /*************************************************************************
     * 2. MOBILE APP STATE
     *************************************************************************/
    const AppState = {
      activeTab: 'dashboard',      // 'dashboard' | 'infra' | 'alerts' | 'config'
      infraSubTab: 'apps',         // 'apps' | 'db' | 'api' | 'dq'
      selectedAppId: 'ALL',
      selectedEnv: 'PROD',
      timeRange: '1h',
      alertStatusFilter: 'ALL',
      alertSevFilter: 'ALL',
      quietMode: false,
      countdown: 30,
      isFullscreen: false,
      charts: []
    };

    /*************************************************************************
     * 3. UI & GESTURE HELPERS
     *************************************************************************/
    function showMobileToast(msg, type = 'info') {
      const box = document.getElementById('mobile-toast');
      const bg = type === 'success' ? 'bg-emerald-600' : type === 'warning' ? 'bg-amber-500' : type === 'error' ? 'bg-red-600' : 'bg-slate-900';
      box.innerHTML = `
        <div class="${bg} text-white text-xs font-medium px-3.5 py-2 rounded-full shadow-lg flex items-center gap-1.5 max-w-[92%]">
          <i data-lucide="${type === 'success' ? 'check-circle-2' : 'info'}" class="w-3.5 h-3.5 shrink-0"></i>
          <span class="truncate">${msg}</span>
        </div>
      `;
      lucide.createIcons();
      setTimeout(() => { box.innerHTML = ''; }, 2600);
    }

    function badgeHtml(status, customText = null) {
      const cfg = STATUS_CFG[status] || STATUS_CFG.UNKNOWN;
      return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${cfg.badge}">
        <span class="w-1.5 h-1.5 rounded-full ${cfg.dot}"></span>${customText || cfg.label}
      </span>`;
    }

    function toggleFullScreenFrame() {
      AppState.isFullscreen = !AppState.isFullscreen;
      const shell = document.getElementById('app-shell');
      const txt = document.getElementById('fullscreen-btn-text');
      if (AppState.isFullscreen) {
        shell.classList.add('fullscreen-mode');
        txt.textContent = '退出全屏';
      } else {
        shell.classList.remove('fullscreen-mode');
        txt.textContent = '全屏展开';
      }
      setTimeout(() => {
        AppState.charts.forEach(c => { try { c.resize(); } catch (e) {} });
      }, 260);
    }

    function disposeCharts() {
      AppState.charts.forEach(c => { try { c.dispose(); } catch (e) {} });
      AppState.charts = [];
    }

    function updateAlertBadges() {
      const pendingCount = MobileDB.alerts.filter(a => a.status === '待处理' || a.status === '处理中').length;
      const b = document.getElementById('bottom-alert-badge');
      if (b) {
        b.textContent = pendingCount;
        b.style.display = pendingCount > 0 ? 'flex' : 'none';
      }
    }

    /*************************************************************************
     * 4. TOP HEADER & BOTTOM TAB NAVIGATION
     *************************************************************************/
    function setEnv(env) {
      AppState.selectedEnv = env;
      document.querySelectorAll('.env-pill').forEach(btn => {
        if (btn.dataset.env === env) {
          btn.className = 'env-pill px-2 py-1 rounded-md font-semibold bg-white text-[#165DFF] shadow-2xs transition';
        } else {
          btn.className = 'env-pill px-2 py-1 rounded-md font-medium text-slate-500 transition';
        }
      });
      renderCurrentTab();
      const names = { PROD: '生产环境', STAGING: '测试环境', DEV: '开发环境' };
      showMobileToast(`已切换至 ${names[env]}`, 'info');
    }

    function switchTab(tab) {
      AppState.activeTab = tab;
      document.querySelectorAll('.tab-btn').forEach(btn => {
        if (btn.dataset.tab === tab) {
          btn.classList.remove('text-slate-500');
          btn.classList.add('text-[#165DFF]');
          btn.querySelector('span').classList.add('font-semibold');
        } else {
          btn.classList.add('text-slate-500');
          btn.classList.remove('text-[#165DFF]');
          btn.querySelector('span').classList.remove('font-semibold');
        }
      });
      renderCurrentTab();
    }

    function triggerManualRefresh() {
      AppState.countdown = 30;
      document.getElementById('header-countdown').textContent = '30s';
      renderCurrentTab();
      showMobileToast('已同步最新实时监控指标', 'success');
    }

    function getFilteredApps() {
      return MobileDB.apps.filter(a => {
        if (AppState.selectedAppId !== 'ALL' && a.id !== AppState.selectedAppId) return false;
        return true;
      });
    }

    function renderCurrentTab() {
      disposeCharts();
      updateAlertBadges();
      const vp = document.getElementById('mobile-viewport');
      vp.scrollTop = 0;

      if (AppState.activeTab === 'dashboard') {
        vp.innerHTML = renderDashboardTab();
        lucide.createIcons();
        initMobileDashboardChart();
      } else if (AppState.activeTab === 'infra') {
        vp.innerHTML = renderInfraTab();
        lucide.createIcons();
      } else if (AppState.activeTab === 'alerts') {
        vp.innerHTML = renderAlertsTab();
        lucide.createIcons();
      } else if (AppState.activeTab === 'config') {
        vp.innerHTML = renderConfigTab();
        lucide.createIcons();
      }
    }

    /*************************************************************************
     * 5. TAB 1: 监控大盘 (MOBILE DASHBOARD)
     *************************************************************************/
    function renderDashboardTab() {
      const apps = getFilteredApps();
      const activeAlerts = MobileDB.alerts.filter(a => a.status === '待处理' || a.status === '处理中');
      const abnormalAppsCount = MobileDB.apps.filter(a => a.status !== 'NORMAL').length;

      return `
        <!-- 1. Compact 2x2 KPI Grid -->
        <div class="grid grid-cols-2 gap-2.5">
          <div onclick="switchTab('infra'); AppState.infraSubTab='apps'; renderCurrentTab()" class="mobile-card p-3 cursor-pointer">
            <div class="flex items-center justify-between text-[11px] text-slate-500">
              <span>在线应用总数</span>
              <span class="w-5 h-5 rounded-md bg-blue-50 text-[#165DFF] flex items-center justify-center"><i data-lucide="layers" class="w-3 h-3"></i></span>
            </div>
            <div class="text-xl font-bold font-mono text-slate-900 mt-1">${MobileDB.apps.length} <span class="text-xs font-normal text-emerald-600">全在线</span></div>
            <div class="text-[10px] text-slate-400 mt-0.5">覆盖 148 个监控对象</div>
          </div>

          <div onclick="switchTab('infra'); AppState.infraSubTab='apps'; renderCurrentTab()" class="mobile-card p-3 cursor-pointer">
            <div class="flex items-center justify-between text-[11px] text-slate-500">
              <span>异常应用数量</span>
              <span class="w-5 h-5 rounded-md bg-red-50 text-red-600 flex items-center justify-center"><i data-lucide="alert-octagon" class="w-3 h-3"></i></span>
            </div>
            <div class="text-xl font-bold font-mono text-red-600 mt-1">${abnormalAppsCount} <span class="text-xs font-normal text-slate-500">需关注</span></div>
            <div class="text-[10px] text-slate-400 mt-0.5">1 严重 · 2 警告</div>
          </div>

          <div onclick="switchTab('alerts')" class="mobile-card p-3 cursor-pointer">
            <div class="flex items-center justify-between text-[11px] text-slate-500">
              <span>待处理告警</span>
              <span class="w-5 h-5 rounded-md bg-amber-50 text-amber-600 flex items-center justify-center"><i data-lucide="bell-ring" class="w-3 h-3"></i></span>
            </div>
            <div class="text-xl font-bold font-mono text-amber-600 mt-1">${activeAlerts.length} <span class="text-xs font-normal text-slate-500">条聚合</span></div>
            <div class="text-[10px] text-slate-400 mt-0.5">已抑制 39 条风暴告警</div>
          </div>

          <div onclick="switchTab('infra'); AppState.infraSubTab='api'; renderCurrentTab()" class="mobile-card p-3 cursor-pointer">
            <div class="flex items-center justify-between text-[11px] text-slate-500">
              <span>整体可用率</span>
              <span class="w-5 h-5 rounded-md bg-emerald-50 text-emerald-600 flex items-center justify-center"><i data-lucide="shield-check" class="w-3 h-3"></i></span>
            </div>
            <div class="text-xl font-bold font-mono text-emerald-600 mt-1">99.94%</div>
            <div class="text-[10px] text-slate-400 mt-0.5">今日请求 698.7 万次</div>
          </div>
        </div>

        <!-- 2. Real-time Anomaly Ticker (Horizontal Swipeable Cards) -->
        <div>
          <div class="flex items-center justify-between mb-2 px-0.5">
            <span class="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <i data-lucide="zap" class="w-3.5 h-3.5 text-amber-500"></i> 实时异常动态
            </span>
            <button onclick="switchTab('alerts')" class="text-[11px] font-medium text-[#165DFF]">全部告警 &rarr;</button>
          </div>
          <div class="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
            ${MobileDB.alerts.slice(0, 3).map(al => `
              <div onclick="openAlertActionSheet('${al.id}')" class="min-w-[275px] max-w-[275px] mobile-card p-3 border-l-4 ${al.severity === 'CRITICAL' ? 'border-l-red-500' : 'border-l-amber-500'} cursor-pointer shrink-0">
                <div class="flex items-center justify-between gap-1 mb-1">
                  ${badgeHtml(al.severity)}
                  <span class="text-[10px] font-mono text-slate-400">${al.time} · 聚合${al.count}次</span>
                </div>
                <div class="text-xs font-bold text-slate-900 line-clamp-1">${al.title}</div>
                <div class="flex items-center justify-between mt-1.5 text-[11px] text-slate-500">
                  <span class="truncate max-w-[165px]">${al.app}</span>
                  <span class="font-semibold text-[#165DFF]">立即处置 &rarr;</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- 3. Interactive Trend Chart with Time Range Pills -->
        <div class="mobile-card p-3.5">
          <div class="flex items-center justify-between gap-2 mb-2">
            <div>
              <div class="text-xs font-bold text-slate-900">核心链路 QPS 与平均耗时</div>
              <div class="text-[10px] text-slate-400">峰值 QPS 18.6k · 当前平均耗时 148ms</div>
            </div>
            <div class="flex bg-slate-100 p-0.5 rounded-lg text-[10px]">
              ${['15m', '1h', '6h', '24h'].map(t => `
                <button onclick="AppState.timeRange='${t}'; renderCurrentTab()" class="px-2 py-0.5 rounded-md ${AppState.timeRange === t ? 'bg-white text-[#165DFF] font-bold shadow-2xs' : 'text-slate-500'}">${t}</button>
              `).join('')}
            </div>
          </div>
          <div id="mobile-trend-chart" class="h-40 w-full"></div>
        </div>

        <!-- 4. Core Service Health List -->
        <div>
          <div class="flex items-center justify-between mb-2 px-0.5">
            <span class="text-xs font-bold text-slate-800">核心服务运行状态</span>
            <span class="text-[10px] text-slate-400">点击卡片查看 JVM / 线程池 / 依赖</span>
          </div>
          <div class="space-y-2.5">
            ${apps.map(app => `
              <div onclick="openAppDetailSlide('${app.id}')" class="mobile-card p-3.5 cursor-pointer">
                <div class="flex items-center justify-between gap-2 mb-2">
                  <div class="min-w-0">
                    <div class="flex items-center gap-1.5">
                      <span class="font-bold text-sm text-slate-900 truncate">${app.name}</span>
                      <span class="px-1.5 py-0.2 rounded bg-slate-100 font-mono text-[10px] text-slate-600">${app.env}</span>
                    </div>
                    <div class="font-mono text-[11px] text-slate-400 truncate">${app.code}</div>
                  </div>
                  ${badgeHtml(app.status)}
                </div>

                <!-- Mini Resource Bars -->
                <div class="grid grid-cols-2 gap-3 text-[11px] mb-2">
                  <div>
                    <div class="flex justify-between text-slate-500 mb-0.5">
                      <span>CPU</span>
                      <span class="font-mono font-semibold ${app.cpu > 85 ? 'text-red-600' : 'text-slate-700'}">${app.cpu}%</span>
                    </div>
                    <div class="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div class="h-full ${app.cpu > 85 ? 'bg-red-500' : app.cpu > 70 ? 'bg-amber-500' : 'bg-[#165DFF]'}" style="width:${app.cpu}%"></div>
                    </div>
                  </div>
                  <div>
                    <div class="flex justify-between text-slate-500 mb-0.5">
                      <span>内存</span>
                      <span class="font-mono font-semibold ${app.mem > 85 ? 'text-red-600' : 'text-slate-700'}">${app.mem}%</span>
                    </div>
                    <div class="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div class="h-full ${app.mem > 85 ? 'bg-red-500' : app.mem > 75 ? 'bg-amber-500' : 'bg-emerald-500'}" style="width:${app.mem}%"></div>
                    </div>
                  </div>
                </div>

                <div class="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                  <span>成功率 <strong class="font-mono ${app.successRate < 98 ? 'text-red-600' : 'text-emerald-600'}">${app.successRate}%</strong></span>
                  <span>P99 <strong class="font-mono text-slate-800">${app.p99}ms</strong></span>
                  <span class="text-[#165DFF] font-semibold flex items-center">详情 <i data-lucide="chevron-right" class="w-3.5 h-3.5"></i></span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }

    function initMobileDashboardChart() {
      const el = document.getElementById('mobile-trend-chart');
      if (!el) return;
      const chart = echarts.init(el);
      const scale = AppState.timeRange === '15m' ? 0.96 : AppState.timeRange === '24h' ? 1.08 : 1;
      chart.setOption({
        tooltip: { trigger: 'axis', confine: true, textStyle: { fontSize: 11 } },
        grid: { top: 14, right: 8, bottom: 20, left: 36 },
        xAxis: {
          type: 'category',
          data: ['11:00', '11:10', '11:20', '11:30', '11:40', '11:46'],
          axisLine: { lineStyle: { color: '#E2E8F0' } },
          axisLabel: { color: '#64748B', fontSize: 10 }
        },
        yAxis: {
          type: 'value',
          splitLine: { lineStyle: { color: '#F1F5F9' } },
          axisLabel: { color: '#64748B', fontSize: 10 }
        },
        series: [
          {
            name: 'QPS (百)',
            type: 'line',
            smooth: true,
            showSymbol: false,
            itemStyle: { color: '#165DFF' },
            areaStyle: { color: 'rgba(22, 93, 255, 0.08)' },
            data: [142, 156, 168, 179, 184, 186.5].map(v => +(v * scale).toFixed(1))
          },
          {
            name: '平均耗时(ms)',
            type: 'line',
            smooth: true,
            showSymbol: false,
            itemStyle: { color: '#F59E0B' },
            data: [68, 74, 92, 128, 145, 148]
          }
        ]
      });
      AppState.charts.push(chart);
    }

    /*************************************************************************
     * 6. TAB 2: 基础设施与数据质量 (4 SEGMENTED SUB-VIEWS)
     *************************************************************************/
    function renderInfraTab() {
      const subTabs = [
        { id: 'apps', label: '应用/主机' },
        { id: 'db', label: '库与中间件' },
        { id: 'api', label: '接口/链路' },
        { id: 'dq', label: '数据质量' }
      ];

      let content = '';
      if (AppState.infraSubTab === 'apps') {
        content = `
          <div class="text-xs font-bold text-slate-800 px-0.5">服务器节点负载 (${MobileDB.servers.length})</div>
          <div class="space-y-2.5">
            ${MobileDB.servers.map(s => `
              <div class="mobile-card p-3.5">
                <div class="flex items-center justify-between mb-1.5">
                  <div>
                    <div class="font-bold text-xs text-slate-900">${s.hostname}</div>
                    <div class="font-mono text-[11px] text-slate-400">${s.ip} · ${s.os}</div>
                  </div>
                  ${badgeHtml(s.status)}
                </div>
                <div class="grid grid-cols-4 gap-1.5 text-center text-[11px] bg-slate-50 p-2 rounded-lg mt-2">
                  <div><span class="text-slate-400 block text-[10px]">CPU</span><strong class="font-mono ${s.cpu > 85 ? 'text-red-600' : 'text-slate-800'}">${s.cpu}%</strong></div>
                  <div><span class="text-slate-400 block text-[10px]">内存</span><strong class="font-mono text-slate-800">${s.mem}%</strong></div>
                  <div><span class="text-slate-400 block text-[10px]">磁盘</span><strong class="font-mono text-slate-800">${s.disk}%</strong></div>
                  <div><span class="text-slate-400 block text-[10px]">Load</span><strong class="font-mono text-slate-800">${s.load}</strong></div>
                </div>
              </div>
            `).join('')}
          </div>
        `;
      } else if (AppState.infraSubTab === 'db') {
        content = `
          <div class="text-xs font-bold text-slate-800 px-0.5">数据库监控 (区分实例侧 vs 连接池侧)</div>
          <div class="space-y-3">
            ${MobileDB.databases.map(db => `
              <div class="mobile-card p-3.5 space-y-2.5">
                <div class="flex items-center justify-between">
                  <div>
                    <div class="font-bold text-xs text-slate-900">${db.name}</div>
                    <div class="text-[11px] text-indigo-600 font-medium">${db.engine} · ${db.app}</div>
                  </div>
                  ${badgeHtml(db.status)}
                </div>
                <!-- Instance Metrics -->
                <div class="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-[11px]">
                  <div class="font-semibold text-slate-700 mb-1.5">数据库实例侧指标</div>
                  <div class="grid grid-cols-2 gap-y-1 gap-x-2">
                    <div class="flex justify-between"><span class="text-slate-400">连接数:</span><span class="font-mono font-semibold">${db.instConn}</span></div>
                    <div class="flex justify-between"><span class="text-slate-400">慢SQL:</span><span class="font-mono font-semibold ${db.slowSql.includes('14') ? 'text-red-600' : ''}">${db.slowSql}</span></div>
                    <div class="flex justify-between"><span class="text-slate-400">主从延迟:</span><span class="font-mono font-semibold">${db.replLag}</span></div>
                    <div class="flex justify-between"><span class="text-slate-400">锁/死锁:</span><span class="font-mono font-semibold">${db.lockWaits}</span></div>
                  </div>
                </div>
                <!-- Connection Pool Metrics -->
                <div class="bg-blue-50/50 p-2.5 rounded-xl border border-blue-100 text-[11px]">
                  <div class="font-semibold text-blue-900 mb-1 flex justify-between">
                    <span>应用连接池侧</span>
                    <span class="font-mono text-[10px] text-blue-600">${db.poolType}</span>
                  </div>
                  <div class="flex justify-between text-slate-700">
                    <span>活跃: <strong class="font-mono">${db.poolActive}</strong></span>
                    <span>等待: <strong class="font-mono ${db.poolWait.includes('324') ? 'text-red-600' : ''}">${db.poolWait}</strong></span>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>

          <div class="text-xs font-bold text-slate-800 px-0.5 pt-2">中间件健康概览</div>
          <div class="grid grid-cols-1 gap-2.5">
            ${MobileDB.middlewares.map(mw => `
              <div class="mobile-card p-3 flex items-center justify-between gap-2">
                <div class="min-w-0">
                  <div class="flex items-center gap-1.5">
                    <span class="px-1.5 py-0.2 rounded bg-slate-900 text-white font-mono text-[10px] font-bold">${mw.type}</span>
                    <span class="font-bold text-xs text-slate-900 truncate">${mw.name}</span>
                  </div>
                  <div class="text-[11px] font-mono text-slate-500 mt-1 truncate">${mw.k1} · ${mw.k2} · ${mw.k3}</div>
                </div>
                ${badgeHtml(mw.status)}
              </div>
            `).join('')}
          </div>
        `;
      } else if (AppState.infraSubTab === 'api') {
        content = `
          <div class="flex items-center justify-between px-0.5">
            <span class="text-xs font-bold text-slate-800">HTTP 接口探测与断言</span>
            <button onclick="runMobileApiProbe('PRB-01')" class="px-2.5 py-1 rounded-lg bg-[#165DFF] text-white text-[11px] font-semibold flex items-center gap-1">
              <i data-lucide="play" class="w-3 h-3"></i> 一键全量拨测
            </button>
          </div>
          <div class="space-y-2.5">
            ${MobileDB.apiProbes.map(p => `
              <div class="mobile-card p-3.5">
                <div class="flex items-center justify-between mb-1">
                  <span class="font-bold text-xs text-slate-900">${p.name}</span>
                  ${badgeHtml(p.status)}
                </div>
                <div class="font-mono text-[11px] text-slate-500 truncate">${p.method} ${p.url}</div>
                <div class="text-[10px] font-mono text-blue-600 bg-blue-50/70 px-2 py-1 rounded mt-1.5">断言: ${p.assert}</div>
                <div class="flex items-center justify-between mt-2.5 pt-2 border-t border-slate-100 text-[11px]">
                  <span>成功率 <strong class="font-mono">${p.rate}</strong> · P99 <strong class="font-mono">${p.p99}</strong></span>
                  <button onclick="runMobileApiProbe('${p.id}')" class="text-[#165DFF] font-semibold">立即探测 &rarr;</button>
                </div>
              </div>
            `).join('')}
          </div>

          <div class="text-xs font-bold text-slate-800 px-0.5 pt-2">全链路调用追踪 (点击查看瀑布图)</div>
          <div class="space-y-2.5">
            ${MobileDB.traces.map(tr => `
              <div onclick="openTraceSlide('${tr.traceId}')" class="mobile-card p-3.5 cursor-pointer">
                <div class="flex items-center justify-between mb-1">
                  ${badgeHtml(tr.status)}
                  <span class="font-mono text-xs font-bold ${tr.duration > 1000 ? 'text-red-600' : 'text-slate-800'}">${tr.duration} ms</span>
                </div>
                <div class="font-mono text-xs font-semibold text-slate-900 truncate mt-1">${tr.api}</div>
                <div class="flex justify-between text-[10px] font-mono text-slate-400 mt-1">
                  <span>${tr.traceId}</span>
                  <span class="text-[#165DFF] font-sans font-semibold">查看 ${tr.spans.length} 个 Span &rarr;</span>
                </div>
              </div>
            `).join('')}
          </div>
        `;
      } else if (AppState.infraSubTab === 'dq') {
        content = `
          <div class="p-3 rounded-xl bg-blue-50 border border-blue-100 text-[11px] text-blue-900 leading-relaxed">
            <strong>业务数据质量卫士：</strong>严格区分技术状态 (HTTP 200) 与业务数据健康度，支持空值、越界、延迟与条数突变检测。
          </div>
          <div class="space-y-2.5">
            ${MobileDB.dqRules.map(dq => `
              <div onclick="openDqPayloadSlide('${dq.id}')" class="mobile-card p-3.5 cursor-pointer">
                <div class="flex items-center justify-between gap-2 mb-1">
                  <span class="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[10px] font-semibold">${dq.type}</span>
                  ${badgeHtml(dq.status)}
                </div>
                <div class="font-bold text-xs text-slate-900 mt-1">${dq.name}</div>
                <div class="mt-2 flex flex-wrap gap-1.5 text-[10px]">
                  <span class="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-mono border border-emerald-200">技术: ${dq.techTag}</span>
                  <span class="px-1.5 py-0.5 rounded bg-red-50 text-red-700 font-medium border border-red-200">${dq.bizConclusion}</span>
                </div>
                <div class="mt-2 pt-2 border-t border-slate-100 flex justify-between items-center text-[11px] text-slate-400">
                  <span class="font-mono truncate max-w-[200px]">${dq.field}</span>
                  <span class="text-[#165DFF] font-semibold">查看原始报文 &rarr;</span>
                </div>
              </div>
            `).join('')}
          </div>
        `;
      }

      return `
        <!-- Segmented Top Control -->
        <div class="grid grid-cols-4 gap-1 p-1 bg-slate-200/75 rounded-xl text-xs sticky top-0 z-10">
          ${subTabs.map(st => `
            <button onclick="AppState.infraSubTab='${st.id}'; renderCurrentTab()" class="py-1.5 rounded-lg font-medium transition ${AppState.infraSubTab === st.id ? 'bg-white text-[#165DFF] font-bold shadow-2xs' : 'text-slate-600'}">
              ${st.label}
            </button>
          `).join('')}
        </div>
        <div class="space-y-3">${content}</div>
      `;
    }

    function runMobileApiProbe(probeId) {
      const prb = MobileDB.apiProbes.find(p => p.id === probeId) || MobileDB.apiProbes[0];
      showMobileToast(`正在拨测 ${prb.name}...`, 'info');
      setTimeout(() => {
        showMobileToast(`拨测完成: HTTP 200 OK (耗时 62ms)`, 'success');
      }, 650);
    }

    /*************************************************************************
     * 7. TAB 3: 告警中心 (MOBILE ALERT CENTER + BOTTOM SHEET ACTION)
     *************************************************************************/
    function renderAlertsTab() {
      const statuses = ['ALL', '待处理', '处理中', '已恢复', '已关闭'];
      const filtered = MobileDB.alerts.filter(a => {
        if (AppState.alertStatusFilter !== 'ALL' && a.status !== AppState.alertStatusFilter) return false;
        if (AppState.alertSevFilter !== 'ALL' && a.severity !== AppState.alertSevFilter) return false;
        return true;
      });

      return `
        <!-- Filter Pills -->
        <div class="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          ${statuses.map(st => `
            <button onclick="AppState.alertStatusFilter='${st}'; renderCurrentTab()" class="px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition ${AppState.alertStatusFilter === st ? 'bg-[#165DFF] text-white border-[#165DFF]' : 'bg-white text-slate-600 border-slate-200'}">
              ${st === 'ALL' ? '全部状态' : st}
            </button>
          `).join('')}
        </div>

        <div class="flex items-center justify-between text-[11px] text-slate-500 px-0.5">
          <span>已自动聚合收敛相同规则连续异常，防止风暴</span>
          <select onchange="AppState.alertSevFilter=this.value; renderCurrentTab()" class="bg-white border border-slate-200 rounded-lg px-2 py-1 text-[11px] text-slate-700">
            <option value="ALL" ${AppState.alertSevFilter === 'ALL' ? 'selected' : ''}>全部级别</option>
            <option value="CRITICAL" ${AppState.alertSevFilter === 'CRITICAL' ? 'selected' : ''}>仅看严重</option>
            <option value="WARNING" ${AppState.alertSevFilter === 'WARNING' ? 'selected' : ''}>仅看警告</option>
          </select>
        </div>

        <!-- Aggregated Alert Cards -->
        <div class="space-y-2.5">
          ${filtered.length === 0 ? `<div class="mobile-card p-8 text-center text-xs text-slate-400">当前筛选条件下暂无告警记录</div>` : ''}
          ${filtered.map(al => `
            <div onclick="openAlertActionSheet('${al.id}')" class="mobile-card p-3.5 cursor-pointer border-l-4 ${al.severity === 'CRITICAL' ? 'border-l-red-500' : 'border-l-amber-500'}">
              <div class="flex items-center justify-between gap-2 mb-1.5">
                <div class="flex items-center gap-1.5">
                  ${badgeHtml(al.severity)}
                  <span class="px-1.5 py-0.2 rounded bg-slate-100 text-slate-700 font-mono text-[10px] font-bold">聚合 ${al.count} 次</span>
                </div>
                <span class="text-[11px] font-semibold ${al.status === '已恢复' ? 'text-emerald-600' : al.status === '处理中' ? 'text-[#165DFF]' : al.status === '已关闭' ? 'text-slate-400' : 'text-red-600'}">${al.status}</span>
              </div>

              <div class="font-bold text-xs text-slate-900 leading-snug">${al.title}</div>
              <div class="font-mono text-[11px] text-slate-400 mt-1 truncate">${al.app} · ${al.target}</div>

              <div class="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span>持续 ${al.duration} · 处理人: <strong class="text-slate-700">${al.assignee}</strong></span>
                <span class="text-[#165DFF] font-semibold">处置 &rarr;</span>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    /*************************************************************************
     * 8. TAB 4: 配置与我的 (MOBILE OPS & CONFIGURATION)
     *************************************************************************/
    function renderConfigTab() {
      return `
        <!-- SRE On-Duty Profile Card -->
        <div class="mobile-card p-4 flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-11 h-11 rounded-full bg-[#165DFF] text-white font-bold text-base flex items-center justify-center">陈</div>
            <div>
              <div class="font-bold text-sm text-slate-900">陈默 · SRE 架构师</div>
              <div class="text-[11px] text-slate-500 mt-0.5">当前角色: 今日主值班专家 (On-Call)</div>
            </div>
          </div>
          <span class="px-2 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold">值班中</span>
        </div>

        <!-- Quick Mobile Ops Controls -->
        <div class="mobile-card p-3.5 space-y-3">
          <div class="text-xs font-bold text-slate-800">移动端快捷运维控制</div>

          <div class="flex items-center justify-between py-1">
            <div>
              <div class="text-xs font-semibold text-slate-800">非核心告警免打扰静音</div>
              <div class="text-[11px] text-slate-400">开启后仅接收 P0/严重级别推送</div>
            </div>
            <button onclick="AppState.quietMode=!AppState.quietMode; renderCurrentTab(); showMobileToast(AppState.quietMode ? '已开启免打扰模式' : '已恢复全量告警推送', 'info')" class="w-11 h-6 rounded-full transition p-0.5 ${AppState.quietMode ? 'bg-[#165DFF]' : 'bg-slate-300'}">
              <div class="w-5 h-5 rounded-full bg-white shadow-xs transform transition ${AppState.quietMode ? 'translate-x-5' : 'translate-x-0'}"></div>
            </button>
          </div>

          <div class="pt-2 border-t border-slate-100 flex items-center justify-between">
            <div>
              <div class="text-xs font-semibold text-slate-800">全链路数据质量巡检任务</div>
              <div class="text-[11px] text-slate-400">立即触发 12 类规则快照校验</div>
            </div>
            <button onclick="showMobileToast('已下发全量巡检任务，预计 5 秒完成', 'success')" class="px-3 py-1.5 rounded-lg bg-blue-50 text-[#165DFF] font-semibold text-xs">
              立即执行
            </button>
          </div>
        </div>

        <!-- App Management Quick Toggle -->
        <div class="mobile-card p-3.5 space-y-2.5">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold text-slate-800">纳管应用启停管理 (${MobileDB.apps.length})</span>
            <button onclick="openAddAppSheet()" class="text-xs font-semibold text-[#165DFF]">+ 新增应用</button>
          </div>
          <div class="divide-y divide-slate-100">
            ${MobileDB.apps.slice(0, 4).map(app => `
              <div class="py-2 flex items-center justify-between text-xs">
                <div>
                  <div class="font-semibold text-slate-800">${app.name}</div>
                  <div class="font-mono text-[10px] text-slate-400">${app.code}</div>
                </div>
                <button onclick="app.enabled=!app.enabled; renderCurrentTab(); showMobileToast('${app.name} 监控采集已'+(app.enabled?'启用':'暂停'), 'info')" class="px-2.5 py-1 rounded-md text-[11px] font-medium border ${app.enabled ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-500 border-slate-200'}">
                  ${app.enabled ? '采集中' : '已暂停'}
                </button>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Third-Party & Custom Monitoring Adapters -->
        <div class="mobile-card p-3.5 space-y-2.5">
          <div class="text-xs font-bold text-slate-800">监控接入适配器状态</div>
          <div class="space-y-2">
            ${MobileDB.integrations.map(intg => `
              <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-2">
                <div class="min-w-0">
                  <div class="flex items-center gap-1.5">
                    <span class="font-bold text-xs text-slate-900 truncate">${intg.name}</span>
                  </div>
                  <div class="text-[10px] text-slate-500 mt-0.5">${intg.role} · ${intg.latency}</div>
                </div>
                <button onclick="testMobileAdapter('${intg.name}')" class="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-medium text-[#165DFF] shrink-0">
                  测试连接
                </button>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Notification Channels -->
        <div class="mobile-card p-3.5 space-y-2">
          <div class="text-xs font-bold text-slate-800">告警通知渠道开关</div>
          ${MobileDB.channels.map(ch => `
            <div class="flex items-center justify-between py-1.5 text-xs border-b last:border-none border-slate-100">
              <span class="text-slate-700">${ch.name}</span>
              <button onclick="ch.enabled=!ch.enabled; renderCurrentTab()" class="w-9 h-5 rounded-full p-0.5 transition ${ch.enabled ? 'bg-emerald-500' : 'bg-slate-300'}">
                <div class="w-4 h-4 rounded-full bg-white transform transition ${ch.enabled ? 'translate-x-4' : 'translate-x-0'}"></div>
              </button>
            </div>
          `).join('')}
        </div>

        <!-- Recent Audit Logs -->
        <div class="mobile-card p-3.5 space-y-2">
          <div class="text-xs font-bold text-slate-800">最近操作审计日志</div>
          <div class="space-y-2 text-[11px]">
            ${MobileDB.auditLogs.map(l => `
              <div class="flex gap-2 text-slate-600">
                <span class="font-mono text-slate-400 shrink-0">${l.time}</span>
                <span><strong class="text-slate-800">${l.user}</strong> ${l.text}</span>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }

    function testMobileAdapter(name) {
      showMobileToast(`正在检测 [${name}] 连通性...`, 'info');
      setTimeout(() => {
        showMobileToast(`[${name}] 握手成功，延迟 14ms`, 'success');
      }, 500);
    }

    /*************************************************************************
     * 9. FULL-SCREEN SLIDE-OVER DETAIL PAGES (APP, TRACE, DATA QUALITY)
     *************************************************************************/
    function openSlidePage(title, bodyHtml, actionHtml = '') {
      document.getElementById('slide-page-title').textContent = title;
      document.getElementById('slide-page-body').innerHTML = bodyHtml;
      document.getElementById('slide-page-action').innerHTML = actionHtml;
      document.getElementById('slide-page').classList.remove('hidden');
      lucide.createIcons();
    }

    function closeSlidePage() {
      document.getElementById('slide-page').classList.add('hidden');
    }

    function openAppDetailSlide(appId, subTab = 'jvm') {
      const app = MobileDB.apps.find(a => a.id === appId) || MobileDB.apps[0];
      const tabs = [
        { id: 'jvm', label: 'JVM 监控' },
        { id: 'pool', label: '线程池' },
        { id: 'api', label: '接口调用' },
        { id: 'deps', label: '上下游依赖' }
      ];

      let detailHtml = '';
      if (subTab === 'jvm') {
        detailHtml = `
          <div class="grid grid-cols-2 gap-2.5 text-xs">
            <div class="mobile-card p-3"><span class="text-slate-400 block text-[11px]">Heap 堆内存</span><strong class="font-mono text-slate-900 mt-1 block">${app.jvm.heap}</strong></div>
            <div class="mobile-card p-3"><span class="text-slate-400 block text-[11px]">Old Gen 老年代</span><strong class="font-mono text-amber-600 mt-1 block">${app.jvm.oldGen}</strong></div>
            <div class="mobile-card p-3"><span class="text-slate-400 block text-[11px]">Metaspace 元空间</span><strong class="font-mono text-slate-900 mt-1 block">${app.jvm.metaspace}</strong></div>
            <div class="mobile-card p-3"><span class="text-slate-400 block text-[11px]">GC 次数 / 耗时</span><strong class="font-mono text-slate-900 mt-1 block">${app.jvm.gc}</strong></div>
            <div class="mobile-card p-3"><span class="text-slate-400 block text-[11px]">活跃 / 总线程</span><strong class="font-mono text-slate-900 mt-1 block">${app.jvm.threads}</strong></div>
            <div class="mobile-card p-3"><span class="text-slate-400 block text-[11px]">死锁检测</span><strong class="font-mono text-emerald-600 mt-1 block">${app.jvm.deadlocks} 个死锁</strong></div>
          </div>
        `;
      } else if (subTab === 'pool') {
        detailHtml = `
          <div class="mobile-card p-4 space-y-2.5 text-xs">
            <div class="font-mono font-bold text-slate-900">${app.threadPool.name}</div>
            <div class="grid grid-cols-2 gap-2">
              <div class="p-2.5 rounded-lg bg-slate-50"><span class="text-slate-400 block text-[10px]">活跃 / 最大线程</span><strong class="font-mono text-blue-600">${app.threadPool.active} / ${app.threadPool.max}</strong></div>
              <div class="p-2.5 rounded-lg bg-slate-50"><span class="text-slate-400 block text-[10px]">队列积压 / 拒绝</span><strong class="font-mono ${app.threadPool.rejected > 0 ? 'text-red-600' : 'text-slate-800'}">${app.threadPool.queue} / ${app.threadPool.rejected}</strong></div>
            </div>
          </div>
        `;
      } else if (subTab === 'api') {
        detailHtml = `
          <div class="space-y-2.5">
            ${app.apis.map(api => `
              <div class="mobile-card p-3 text-xs">
                <div class="flex justify-between items-center mb-1">
                  <span class="px-1.5 py-0.2 rounded bg-blue-50 text-blue-700 font-mono font-bold text-[10px]">${api.method}</span>
                  ${badgeHtml(api.status)}
                </div>
                <div class="font-mono font-semibold text-slate-800 truncate">${api.url}</div>
                <div class="flex justify-between text-[11px] text-slate-500 mt-1.5 font-mono">
                  <span>QPS: ${api.qps}</span>
                  <span>P99: ${api.p99}</span>
                  <span>成功率: ${api.rate}</span>
                </div>
              </div>
            `).join('')}
          </div>
        `;
      } else {
        detailHtml = `
          <div class="mobile-card p-3.5 space-y-2 text-xs">
            <div class="font-bold text-slate-800 mb-1">调用拓扑链路关系</div>
            ${app.deps.map(d => `
              <div class="p-2.5 rounded-lg bg-slate-50 border border-slate-100 font-mono text-[11px] text-slate-700 flex items-center gap-2">
                <span class="w-2 h-2 rounded-full bg-[#165DFF] shrink-0"></span>
                <span>${d}</span>
              </div>
            `).join('')}
          </div>
        `;
      }

      const html = `
        <div class="mobile-card p-3.5">
          <div class="flex items-center justify-between mb-1">
            <span class="font-bold text-sm text-slate-900">${app.name}</span>
            ${badgeHtml(app.status)}
          </div>
          <div class="font-mono text-[11px] text-slate-500">${app.code} · ${app.stack}</div>
          <div class="text-[11px] text-slate-400 mt-1">节点: ${app.ip} · 负责人: ${app.owner}</div>
        </div>

        <div class="grid grid-cols-4 gap-1 p-1 bg-slate-200/75 rounded-xl text-[11px]">
          ${tabs.map(t => `
            <button onclick="openAppDetailSlide('${app.id}', '${t.id}')" class="py-1.5 rounded-lg font-medium ${subTab === t.id ? 'bg-white text-[#165DFF] font-bold shadow-2xs' : 'text-slate-600'}">${t.label}</button>
          `).join('')}
        </div>

        ${detailHtml}
      `;

      openSlidePage(app.name, html);
    }

    function openTraceSlide(traceId) {
      const tr = MobileDB.traces.find(t => t.traceId === traceId) || MobileDB.traces[0];
      const maxDur = tr.duration || 1;
      const html = `
        <div class="mobile-card p-3.5 text-xs">
          <div class="flex items-center justify-between mb-1">
            ${badgeHtml(tr.status)}
            <span class="font-mono font-bold text-sm ${tr.duration > 1000 ? 'text-red-600' : 'text-slate-900'}">${tr.duration} ms</span>
          </div>
          <div class="font-mono font-bold text-slate-900 mt-1">${tr.api}</div>
          <div class="font-mono text-[10px] text-slate-400 mt-0.5">TraceId: ${tr.traceId} · ${tr.time}</div>
        </div>

        <div class="text-xs font-bold text-slate-800 px-0.5">调用链 Span 耗时瀑布图</div>
        <div class="space-y-2.5">
          ${tr.spans.map((sp, i) => {
            const left = Math.min(85, Math.round((sp.start / maxDur) * 100));
            const width = Math.max(5, Math.round((sp.dur / maxDur) * 100));
            const barColor = sp.status === 'ERROR' ? 'bg-red-500' : sp.status === 'WARNING' ? 'bg-amber-500' : 'bg-[#165DFF]';
            return `
              <div class="mobile-card p-3 text-xs" style="margin-left:${i === 0 ? 0 : 8}px">
                <div class="flex justify-between items-center font-mono text-[11px] mb-1">
                  <span class="font-bold text-slate-800">${sp.svc}</span>
                  <span class="${sp.status === 'ERROR' ? 'text-red-600 font-bold' : 'text-slate-600'}">${sp.dur}ms</span>
                </div>
                <div class="font-mono text-[10px] text-slate-500 truncate mb-1.5">${sp.op}</div>
                <div class="w-full h-2.5 bg-slate-100 rounded overflow-hidden">
                  <div class="h-full ${barColor} rounded" style="margin-left:${left}%; width:${width}%"></div>
                </div>
                <div class="font-mono text-[10px] mt-1 ${sp.status === 'ERROR' ? 'text-red-600' : 'text-slate-400'}">${sp.tag}</div>
              </div>
            `;
          }).join('')}
        </div>
      `;
      openSlidePage('调用链瀑布图', html);
    }

    function openDqPayloadSlide(dqId) {
      const dq = MobileDB.dqRules.find(d => d.id === dqId) || MobileDB.dqRules[0];
      const html = `
        <div class="mobile-card p-3.5 text-xs space-y-2">
          <div class="flex items-center justify-between">
            <span class="font-bold text-slate-900">${dq.name}</span>
            ${badgeHtml(dq.status)}
          </div>
          <div class="flex flex-wrap gap-1.5 text-[10px]">
            <span class="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-mono">技术: ${dq.techTag}</span>
            <span class="px-2 py-0.5 rounded bg-red-50 text-red-700 font-semibold">${dq.bizConclusion}</span>
          </div>
          <p class="text-slate-600 leading-relaxed">${dq.desc}</p>
        </div>

        <div class="text-xs font-bold text-slate-800 px-0.5">异常采样原始报文快照</div>
        <pre class="p-3.5 rounded-xl bg-slate-900 text-emerald-400 font-mono text-[11px] overflow-x-auto leading-relaxed">${JSON.stringify(dq.payload, null, 2)}</pre>
      `;
      openSlidePage('数据质量取证详情', html);
    }

    /*************************************************************************
     * 10. BOTTOM ACTION SHEETS (ALERT OPS, GLOBAL SEARCH, APP FILTER, ADD APP)
     *************************************************************************/
    function openBottomSheet(title, bodyHtml) {
      document.getElementById('sheet-title').textContent = title;
      document.getElementById('sheet-body').innerHTML = bodyHtml;
      document.getElementById('sheet-backdrop').classList.remove('hidden');
      document.getElementById('bottom-sheet').classList.remove('hidden');
      lucide.createIcons();
    }

    function closeBottomSheet() {
      document.getElementById('sheet-backdrop').classList.add('hidden');
      document.getElementById('bottom-sheet').classList.add('hidden');
    }

    // Alert Action Bottom Sheet
    function openAlertActionSheet(alertId) {
      const al = MobileDB.alerts.find(a => a.id === alertId);
      if (!al) return;

      const html = `
        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
          <div class="flex items-center justify-between">
            ${badgeHtml(al.severity)}
            <span class="font-mono text-[11px] text-slate-500">${al.id} · 聚合 ${al.count} 次</span>
          </div>
          <div class="font-bold text-slate-900 text-xs pt-1">${al.title}</div>
          <div class="text-[11px] text-slate-500">归属: ${al.app} · 当前状态: <strong>${al.status}</strong> (${al.assignee})</div>
        </div>

        <!-- Quick Action Buttons -->
        <div class="grid grid-cols-3 gap-2">
          <button onclick="ackMobileAlert('${al.id}')" class="py-2 rounded-xl bg-[#165DFF] text-white font-semibold text-xs">确认认领</button>
          <button onclick="assignMobileAlert('${al.id}')" class="py-2 rounded-xl bg-blue-50 text-[#165DFF] font-semibold text-xs">转派李娜</button>
          <button onclick="closeMobileAlert('${al.id}')" class="py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold text-xs">关闭归档</button>
        </div>

        <!-- Add Note Input -->
        <div class="flex gap-2">
          <input id="mobile-alert-note" type="text" placeholder="输入处理备注或止损进展..." class="flex-1 border border-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#165DFF]" />
          <button onclick="addMobileAlertNote('${al.id}')" class="px-3.5 py-2 rounded-xl bg-slate-900 text-white font-semibold text-xs shrink-0">添加备注</button>
        </div>

        <!-- Incident Timeline -->
        <div>
          <div class="font-bold text-slate-800 mb-1.5">处置时间线追踪</div>
          <div class="space-y-1.5 border-l-2 border-slate-200 ml-1.5 pl-3">
            ${al.timeline.map(t => `<div class="text-[11px] text-slate-600">${t}</div>`).join('')}
          </div>
        </div>
      `;
      openBottomSheet('告警协同处置', html);
    }

    function ackMobileAlert(id) {
      const al = MobileDB.alerts.find(a => a.id === id);
      if (al) {
        al.status = '处理中';
        al.assignee = '陈默';
        al.timeline.push(`${new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false })} 陈默确认认领告警`);
      }
      closeBottomSheet();
      renderCurrentTab();
      showMobileToast(`已认领告警 ${id}`, 'success');
    }

    function assignMobileAlert(id) {
      const al = MobileDB.alerts.find(a => a.id === id);
      if (al) {
        al.status = '处理中';
        al.assignee = '李娜';
        al.timeline.push(`${new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false })} 陈默将告警分派给李娜`);
      }
      closeBottomSheet();
      renderCurrentTab();
      showMobileToast(`已分派给李娜处理`, 'info');
    }

    function closeMobileAlert(id) {
      const al = MobileDB.alerts.find(a => a.id === id);
      if (al) {
        al.status = '已关闭';
        al.timeline.push(`${new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false })} 陈默关闭归档告警`);
      }
      closeBottomSheet();
      renderCurrentTab();
      showMobileToast(`告警 ${id} 已关闭`, 'info');
    }

    function addMobileAlertNote(id) {
      const inp = document.getElementById('mobile-alert-note');
      const val = inp ? inp.value.trim() : '';
      if (!val) return;
      const al = MobileDB.alerts.find(a => a.id === id);
      if (al) {
        al.timeline.push(`${new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false })} 陈默备注: ${val}`);
        openAlertActionSheet(id);
        showMobileToast('处置备注已保存', 'success');
      }
    }

    // App Filter Bottom Sheet
    function openAppFilterSheet() {
      const options = [{ id: 'ALL', name: '全部应用 (6)', status: 'NORMAL' }, ...MobileDB.apps];
      const html = `
        <div class="space-y-1.5">
          ${options.map(opt => `
            <button onclick="AppState.selectedAppId='${opt.id}'; document.getElementById('selected-app-label').textContent='${opt.name}'; closeBottomSheet(); renderCurrentTab()" class="w-full p-3 rounded-xl border text-left flex items-center justify-between ${AppState.selectedAppId === opt.id ? 'border-[#165DFF] bg-blue-50/50 font-bold text-[#165DFF]' : 'border-slate-100 text-slate-800'}">
              <span>${opt.name}</span>
              ${opt.id !== 'ALL' ? badgeHtml(opt.status) : ''}
            </button>
          `).join('')}
        </div>
      `;
      openBottomSheet('切换监控应用视图', html);
    }

    // Global Search Bottom Sheet
    function openSearchSheet() {
      const html = `
        <input id="mobile-global-q" oninput="filterMobileSearch(this.value)" type="text" placeholder="搜索应用名、IP、接口路径或 TraceId..." class="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#165DFF]" />
        <div id="mobile-search-results" class="space-y-2 pt-1">
          <div class="text-[11px] text-slate-400">快捷跳转：</div>
          <button onclick="closeBottomSheet(); openAppDetailSlide('APP-PAY')" class="w-full p-2.5 rounded-xl bg-slate-50 text-left flex justify-between items-center">
            <span class="font-semibold text-slate-800">统一支付网关 (CPU 91.2%)</span>
            ${badgeHtml('CRITICAL')}
          </button>
          <button onclick="closeBottomSheet(); openTraceSlide('tr-8f92a104c9e24b11')" class="w-full p-2.5 rounded-xl bg-slate-50 text-left flex justify-between items-center">
            <span class="font-mono text-slate-800">tr-8f92a104c9e24b11 (支付超时Trace)</span>
            <span class="text-[#165DFF]">查看 &rarr;</span>
          </button>
        </div>
      `;
      openBottomSheet('全局快速检索', html);
      setTimeout(() => document.getElementById('mobile-global-q')?.focus(), 100);
    }

    function filterMobileSearch(q) {
      const res = document.getElementById('mobile-search-results');
      if (!res) return;
      const kw = q.trim().toLowerCase();
      if (!kw) return;
      const matchedApps = MobileDB.apps.filter(a => a.name.toLowerCase().includes(kw) || a.code.toLowerCase().includes(kw) || a.ip.includes(kw));
      res.innerHTML = matchedApps.length
        ? matchedApps.map(a => `
            <button onclick="closeBottomSheet(); openAppDetailSlide('${a.id}')" class="w-full p-2.5 rounded-xl bg-slate-50 text-left flex justify-between items-center">
              <div><div class="font-bold text-slate-900">${a.name}</div><div class="font-mono text-[10px] text-slate-400">${a.ip}</div></div>
              ${badgeHtml(a.status)}
            </button>
          `).join('')
        : `<div class="text-center py-4 text-slate-400">未找到匹配 "${q}" 的监控对象</div>`;
    }

    // Add App Sheet
    function openAddAppSheet() {
      const html = `
        <div class="space-y-3">
          <div><label class="block text-slate-500 mb-1">应用名称</label><input id="m-app-name" type="text" placeholder="例如：营销优惠券服务" class="w-full border border-slate-300 rounded-xl px-3 py-2" /></div>
          <div><label class="block text-slate-500 mb-1">应用编码</label><input id="m-app-code" type="text" placeholder="coupon-promo-svc" class="w-full border border-slate-300 rounded-xl px-3 py-2 font-mono" /></div>
          <button onclick="submitMobileAddApp()" class="w-full py-2.5 rounded-xl bg-[#165DFF] text-white font-semibold text-xs">确认接入应用</button>
        </div>
      `;
      openBottomSheet('新增监控应用', html);
    }

    function submitMobileAddApp() {
      const name = document.getElementById('m-app-name').value.trim() || '营销优惠券服务';
      const code = document.getElementById('m-app-code').value.trim() || 'coupon-promo-svc';
      MobileDB.apps.push({
        id: `APP-${Date.now().toString().slice(-3)}`, name, code, group: '营销域', env: 'PROD',
        status: 'NORMAL', cpu: 21.0, mem: 44.5, p99: 45, avgRt: 19, successRate: 100.0, heartbeat: '刚刚', alerts: 0,
        owner: '陈默', stack: 'Spring Boot 3.2', ip: '10.24.30.12:8080', enabled: true,
        jvm: { heap: '1.1 / 4.0 GB', oldGen: '29%', metaspace: '41%', gc: '2次 / 0.04s', threads: '12 / 80', deadlocks: 0 },
        threadPool: { name: 'http-nio-8080-exec', active: 8, max: 128, queue: 0, rejected: 0 },
        apis: [], deps: ['营销优惠券服务 -> Redis Cluster']
      });
      closeBottomSheet();
      renderCurrentTab();
      showMobileToast(`应用 [${name}] 已成功接入`, 'success');
    }

    /*************************************************************************
     * 11. LIFECYCLE & LIVE COUNTDOWN
     *************************************************************************/


export function initEngine() {
  renderCurrentTab()
}

export const engine = {
  AppState,
  showMobileToast,
  badgeHtml,
  toggleFullScreenFrame,
  disposeCharts,
  updateAlertBadges,
  setEnv,
  switchTab,
  triggerManualRefresh,
  getFilteredApps,
  renderCurrentTab,
  renderDashboardTab,
  initMobileDashboardChart,
  renderInfraTab,
  runMobileApiProbe,
  renderAlertsTab,
  renderConfigTab,
  testMobileAdapter,
  openSlidePage,
  closeSlidePage,
  openAppDetailSlide,
  openTraceSlide,
  openDqPayloadSlide,
  openBottomSheet,
  closeBottomSheet,
  openAlertActionSheet,
  ackMobileAlert,
  assignMobileAlert,
  closeMobileAlert,
  addMobileAlertNote,
  openAppFilterSheet,
  openSearchSheet,
  filterMobileSearch,
  openAddAppSheet,
  submitMobileAddApp
}
