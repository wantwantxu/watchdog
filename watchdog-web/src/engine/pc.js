// SPDX-License-Identifier: MIT
// PC monitoring engine: rendered by the original single-file prototype, kept as-is
// so layout, styling and interactions stay pixel-faithful to the reference HTML.
import { MockDB, NAV_CONFIG, STATUS_MAP } from '../data/mock.js'
import { useMonitorStore } from '../stores/monitor.js'
import * as echarts from 'echarts'
import { createIcons, icons } from 'lucide'

let AppState
let store

export function bindStore(piniaStore) {
  store = piniaStore
  AppState = piniaStore.appState
}

const lucide = { createIcons: () => createIcons({ icons }) }


    /*************************************************************************
     * 1. UNIFIED DATA LAYER & MOCK TELEMETRY SERVICE (API Service Abstraction)
     *************************************************************************/
    

    

    /*************************************************************************
     * 2. APPLICATION STATE & NAVIGATION ARCHITECTURE
     *************************************************************************/
    

    

    /*************************************************************************
     * 3. UTILITY & UI FEEDBACK HELPERS
     *************************************************************************/
    function showToast(message, type = 'info') {
      const container = document.getElementById('toast-container');
      const colors = {
        info: 'bg-slate-900 text-white border-slate-700',
        success: 'bg-emerald-600 text-white border-emerald-500',
        warning: 'bg-amber-500 text-white border-amber-400',
        error: 'bg-red-600 text-white border-red-500'
      };
      const icons = {
        info: 'info',
        success: 'check-circle-2',
        warning: 'alert-triangle',
        error: 'x-circle'
      };
      const el = document.createElement('div');
      el.className = `pointer-events-auto flex items-center gap-2.5 px-4 py-2.5 rounded-lg shadow-lg border text-xs font-medium transition-all duration-300 ${colors[type] || colors.info}`;
      el.innerHTML = `<i data-lucide="${icons[type]}" class="w-4 h-4 shrink-0"></i><span>${message}</span>`;
      container.appendChild(el);
      lucide.createIcons();
      setTimeout(() => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(-6px)';
        setTimeout(() => el.remove(), 250);
      }, 3200);
    }

    function renderStatusBadge(statusKey, customLabel = null) {
      const cfg = STATUS_MAP[statusKey] || STATUS_MAP.UNKNOWN;
      return `<span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${cfg.badge}">
        <span class="w-1.5 h-1.5 rounded-full ${cfg.dot}"></span>
        ${customLabel || cfg.label}
      </span>`;
    }

    function disposeCharts() {
      AppState.chartInstances.forEach(c => {
        try { c.dispose(); } catch (e) {}
      });
      AppState.chartInstances = [];
    }

    function updateTimestamp() {
      const now = new Date();
      document.getElementById('last-updated-time').textContent = now.toTimeString().split(' ')[0];
    }

    /*************************************************************************
     * 4. NAVIGATION & GLOBAL FILTER HANDLERS
     *************************************************************************/
    function switchDomain(domain) {
      AppState.domain = domain;
      const monBtn = document.getElementById('domain-btn-monitor');
      const cfgBtn = document.getElementById('domain-btn-config');
      if (domain === 'monitor') {
        monBtn.className = 'py-1.5 px-2 rounded-md flex items-center justify-center gap-1.5 transition bg-white text-[#2563EB] shadow-sm font-semibold';
        cfgBtn.className = 'py-1.5 px-2 rounded-md flex items-center justify-center gap-1.5 transition text-slate-600 hover:text-slate-900';
        if (!NAV_CONFIG.monitor.some(i => i.id === AppState.activePage)) {
          AppState.activePage = 'overview';
        }
      } else {
        cfgBtn.className = 'py-1.5 px-2 rounded-md flex items-center justify-center gap-1.5 transition bg-white text-[#2563EB] shadow-sm font-semibold';
        monBtn.className = 'py-1.5 px-2 rounded-md flex items-center justify-center gap-1.5 transition text-slate-600 hover:text-slate-900';
        if (!NAV_CONFIG.config.some(i => i.id === AppState.activePage)) {
          AppState.activePage = 'cfg-apps';
        }
      }
      renderSidebar();
      renderCurrentPage();
    }

    function navigateTo(pageId, presetFilter = null) {
      // Auto switch domain if needed
      if (NAV_CONFIG.monitor.some(i => i.id === pageId)) {
        AppState.domain = 'monitor';
      } else if (NAV_CONFIG.config.some(i => i.id === pageId)) {
        AppState.domain = 'config';
      }
      AppState.activePage = pageId;
      AppState.presetFilter = presetFilter;

      // Update domain buttons styling
      const monBtn = document.getElementById('domain-btn-monitor');
      const cfgBtn = document.getElementById('domain-btn-config');
      if (AppState.domain === 'monitor') {
        monBtn.className = 'py-1.5 px-2 rounded-md flex items-center justify-center gap-1.5 transition bg-white text-[#2563EB] shadow-sm font-semibold';
        cfgBtn.className = 'py-1.5 px-2 rounded-md flex items-center justify-center gap-1.5 transition text-slate-600 hover:text-slate-900';
      } else {
        cfgBtn.className = 'py-1.5 px-2 rounded-md flex items-center justify-center gap-1.5 transition bg-white text-[#2563EB] shadow-sm font-semibold';
        monBtn.className = 'py-1.5 px-2 rounded-md flex items-center justify-center gap-1.5 transition text-slate-600 hover:text-slate-900';
      }

      // Close mobile sidebar if open
      document.getElementById('mobile-sidebar').classList.add('-translate-x-full');
      document.getElementById('mobile-sidebar-backdrop').classList.add('hidden');

      renderSidebar();
      renderCurrentPage();
    }

    function clearPresetFilter() {
      AppState.presetFilter = null;
      renderCurrentPage();
    }

    function renderSidebar() {
      const items = NAV_CONFIG[AppState.domain];
      const sectionLabel = AppState.domain === 'monitor' ? '运行态势与可观测性' : '平台接入与策略治理';
      const html = `
        <div class="px-2.5 pt-1 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">${sectionLabel}</div>
        ${items.map(item => {
          const isActive = AppState.activePage === item.id;
          const badgeHtml = item.badge
            ? `<span class="ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-full ${item.badgeColor || 'bg-slate-100 text-slate-600'}">${item.badge}</span>`
            : '';
          return `
            <button onclick="navigateTo('${item.id}')" class="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition ${isActive ? 'nav-item-active' : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'}">
              <i data-lucide="${item.icon}" class="w-4 h-4 shrink-0 ${isActive ? 'text-[#2563EB]' : 'text-slate-400'}"></i>
              <span class="truncate">${item.label}</span>
              ${badgeHtml}
            </button>
          `;
        }).join('')}
      `;
      document.getElementById('sidebar-nav').innerHTML = html;
      document.getElementById('mobile-sidebar-nav').innerHTML = html;

      // Update Breadcrumb
      document.getElementById('breadcrumb-domain').textContent = AppState.domain === 'monitor' ? '监控中心' : '配置中心';
      const currentItem = items.find(i => i.id === AppState.activePage);
      document.getElementById('breadcrumb-page').textContent = currentItem ? currentItem.label : '';

      // Update preset filter pill
      const pill = document.getElementById('active-filter-pill');
      if (AppState.presetFilter && AppState.presetFilter.label) {
        pill.classList.remove('hidden');
        document.getElementById('active-filter-text').textContent = `筛选: ${AppState.presetFilter.label}`;
      } else {
        pill.classList.add('hidden');
      }

      lucide.createIcons();
    }

    function toggleMobileSidebar() {
      const sb = document.getElementById('mobile-sidebar');
      const bd = document.getElementById('mobile-sidebar-backdrop');
      sb.classList.toggle('-translate-x-full');
      bd.classList.toggle('hidden');
    }

    function onGlobalFilterChange() {
      AppState.selectedAppId = document.getElementById('global-app-select').value;
      AppState.selectedEnv = document.getElementById('global-env-select').value;
      renderCurrentPage();
      showToast(`已切换上下文: ${AppState.selectedEnv} 环境`, 'info');
    }

    function onGlobalSearch(val) {
      AppState.searchQuery = val.trim().toLowerCase();
      renderCurrentPage();
    }

    function setTimeRange(tr) {
      AppState.timeRange = tr;
      const labels = { '15m': '最近 15 分钟', '1h': '最近 1 小时', '6h': '最近 6 小时', '24h': '最近 24 小时', '7d': '最近 7 天' };
      document.getElementById('display-timerange').textContent = labels[tr] || tr;
      document.querySelectorAll('.tr-btn').forEach(btn => {
        if (btn.dataset.tr === tr) {
          btn.className = 'tr-btn px-2 py-1 rounded-md font-semibold bg-white text-[#2563EB] shadow-sm';
        } else {
          btn.className = 'tr-btn px-2 py-1 rounded-md font-medium text-slate-600 hover:text-slate-900';
        }
      });
      renderCurrentPage();
    }

    function toggleAutoRefresh() {
      AppState.autoRefresh = !AppState.autoRefresh;
      const icon = document.getElementById('refresh-icon');
      const label = document.getElementById('refresh-label');
      if (AppState.autoRefresh) {
        icon.classList.add('text-emerald-600');
        icon.classList.remove('text-slate-400');
        label.textContent = `${AppState.refreshCountdown}s`;
        showToast('已开启自动刷新 (每30秒同步)', 'success');
      } else {
        icon.classList.remove('text-emerald-600');
        icon.classList.add('text-slate-400');
        label.textContent = '暂停';
        showToast('已暂停自动刷新', 'info');
      }
    }

    function manualRefresh() {
      updateTimestamp();
      renderCurrentPage();
      showToast('监控数据已刷新至最新状态', 'success');
    }

    function toggleUserMenu() {
      document.getElementById('user-dropdown').classList.toggle('hidden');
    }

    // Filter helper based on top bar app/env/search
    function getFilteredApps() {
      return MockDB.apps.filter(app => {
        if (AppState.selectedAppId !== 'ALL' && app.id !== AppState.selectedAppId) return false;
        if (AppState.presetFilter?.status && app.status !== AppState.presetFilter.status) return false;
        if (AppState.searchQuery) {
          const q = AppState.searchQuery;
          const match = app.name.toLowerCase().includes(q) || app.code.toLowerCase().includes(q) || app.group.toLowerCase().includes(q) || app.address.includes(q);
          if (!match) return false;
        }
        return true;
      });
    }

    /*************************************************************************
     * 5. VIEW RENDERERS - MONITORING CENTER
     *************************************************************************/
    function renderCurrentPage() {
      disposeCharts();
      updateTimestamp();
      const container = document.getElementById('main-content');

      const routes = {
        'overview': renderOverviewPage,
        'apps': renderAppsPage,
        'servers': renderServersPage,
        'databases': renderDatabasesPage,
        'middlewares': renderMiddlewaresPage,
        'apis': renderApisPage,
        'data-quality': renderDataQualityPage,
        'tracing': renderTracingPage,
        'alerts': renderAlertsPage,
        'events': renderEventsPage,
        // Config Center
        'cfg-apps': renderCfgAppsPage,
        'cfg-integrations': renderCfgIntegrationsPage,
        'cfg-datasources': renderCfgDataSourcesPage,
        'cfg-targets': renderCfgTargetsPage,
        'cfg-apis': renderCfgApisPage,
        'cfg-tasks': renderCfgTasksPage,
        'cfg-rules': renderCfgRulesPage,
        'cfg-policies': renderCfgPoliciesPage,
        'cfg-channels': renderCfgChannelsPage,
        'cfg-users': renderCfgUsersPage,
        'cfg-logs': renderCfgLogsPage
      };

      const renderFn = routes[AppState.activePage] || renderOverviewPage;
      container.innerHTML = renderFn();
      lucide.createIcons();

      // Post-render chart initialization
      if (AppState.activePage === 'overview') initOverviewCharts();
      if (AppState.activePage === 'apis') initApiCharts();
    }

    /* ---------------- 5.1 综合监控大盘 (OVERVIEW DASHBOARD) ---------------- */
    function renderOverviewPage() {
      const apps = getFilteredApps();
      const unhandledAlertsCount = MockDB.alerts.filter(a => a.status === '待处理' || a.status === '处理中').length;

      const kpis = [
        { title: '接入应用总数', value: MockDB.apps.length, sub: '覆盖 4 个核心业务域', color: 'text-slate-900', icon: 'layers', iconBg: 'bg-blue-50 text-blue-600', action: "navigateTo('apps')" },
        { title: '正常应用数量', value: MockDB.apps.filter(a => a.status === 'NORMAL').length, sub: '心跳与指标健康', color: 'text-emerald-600', icon: 'check-circle-2', iconBg: 'bg-emerald-50 text-emerald-600', action: "navigateTo('apps', { status: 'NORMAL', label: '正常应用' })" },
        { title: '异常应用数量', value: MockDB.apps.filter(a => a.status !== 'NORMAL').length, sub: '1 严重 / 2 警告', color: 'text-red-600', icon: 'alert-octagon', iconBg: 'bg-red-50 text-red-600', action: "navigateTo('apps', { status: 'CRITICAL', label: '异常应用' })" },
        { title: '监控对象总数', value: '148', sub: '主机/DB/中间件/探针', color: 'text-slate-900', icon: 'radar', iconBg: 'bg-indigo-50 text-indigo-600', action: "switchDomain('config'); navigateTo('cfg-targets')" },
        { title: '当前未处理告警', value: unhandledAlertsCount, sub: '已聚合去重 39 条风暴', color: 'text-amber-600', icon: 'bell-ring', iconBg: 'bg-amber-50 text-amber-600', action: "navigateTo('alerts', { status: '待处理', label: '未处理告警' })" },
        { title: '整体可用率 (SLA)', value: '99.94%', sub: '目标基准 >= 99.90%', color: 'text-emerald-600', icon: 'activity', iconBg: 'bg-emerald-50 text-emerald-600', action: "navigateTo('apis')" },
        { title: '今日接口请求总量', value: '698.7万', sub: '峰值 QPS 18,650', color: 'text-slate-900', icon: 'globe', iconBg: 'bg-blue-50 text-blue-600', action: "navigateTo('apis')" },
        { title: '今日异常请求数量', value: '35,381', sub: '含业务数据质量异常', color: 'text-red-600', icon: 'shield-alert', iconBg: 'bg-red-50 text-red-600', action: "navigateTo('data-quality')" }
      ];

      return `
        <!-- 1. Top 8 Core KPI Cards -->
        <div class="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-3.5">
          ${kpis.map(k => `
            <div onclick="${k.action}" class="enterprise-card enterprise-card-hover p-3.5 cursor-pointer flex flex-col justify-between">
              <div class="flex items-center justify-between mb-2">
                <span class="text-xs font-medium text-slate-500 truncate">${k.title}</span>
                <div class="w-6 h-6 rounded-md ${k.iconBg} flex items-center justify-center shrink-0">
                  <i data-lucide="${k.icon}" class="w-3.5 h-3.5"></i>
                </div>
              </div>
              <div class="text-xl font-bold font-mono tracking-tight ${k.color}">${k.value}</div>
              <div class="text-[11px] text-slate-400 mt-1 truncate">${k.sub}</div>
            </div>
          `).join('')}
        </div>

        <!-- 2. Middle Split: Application Dependency Topology (Left 7 cols) + Real-time Anomaly Feed (Right 5 cols) -->
        <div class="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <!-- Interactive Application Topology -->
          <div class="xl:col-span-7 enterprise-card p-5 flex flex-col">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h3 class="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <i data-lucide="network" class="w-4 h-4 text-[#2563EB]"></i>
                  核心交易链路依赖拓扑图
                </h3>
                <p class="text-xs text-slate-400 mt-0.5">实时展示上下游调用关系、平均耗时与异常比例（点击节点查看资源详情）</p>
              </div>
              <div class="flex items-center gap-3 text-[11px] text-slate-500">
                <span class="flex items-center gap-1"><span class="w-2 h-2 rounded-full bg-emerald-500"></span>正常</span>
                <span class="flex items-center gap-1"><span class="w-2 h-2 rounded-full bg-amber-500"></span>警告</span>
                <span class="flex items-center gap-1"><span class="w-2 h-2 rounded-full bg-red-500"></span>严重</span>
              </div>
            </div>

            <!-- Interactive SVG Topology Canvas -->
            <div class="bg-slate-50/80 border border-slate-200/80 rounded-xl p-4 overflow-x-auto flex-1 flex flex-col justify-center">
              <div class="min-w-[620px] flex items-center justify-between gap-2 py-2">
                <!-- Node 1: User Traffic -->
                <div onclick="inspectTopoNode('用户请求入口', 'NORMAL', 'QPS: 18,650 | 移动端 68% / Web 32% | 地域分布: 华东/华南正常')" class="cursor-pointer bg-white border border-slate-200 hover:border-blue-400 rounded-xl p-3 w-28 text-center shadow-sm transition">
                  <div class="w-8 h-8 mx-auto rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center mb-1.5">
                    <i data-lucide="users" class="w-4 h-4"></i>
                  </div>
                  <div class="text-xs font-bold text-slate-800">用户请求</div>
                  <div class="text-[10px] font-mono text-emerald-600 mt-0.5">18.6k QPS</div>
                </div>

                <div class="flex flex-col items-center text-[10px] text-slate-400 font-mono shrink-0">
                  <span>12ms</span>
                  <div class="w-10 h-0.5 bg-emerald-400 my-0.5 relative"></div>
                  <span class="text-emerald-600">99.96%</span>
                </div>

                <!-- Node 2: Nginx Ingress -->
                <div onclick="inspectTopoNode('Nginx 边缘网关', 'NORMAL', '活跃连接: 8,420 | 5xx错误率: 0.04% | 上游平均耗时: 42ms')" class="cursor-pointer bg-white border-2 border-emerald-400 hover:shadow-md rounded-xl p-3 w-32 text-center shadow-sm transition">
                  <div class="flex items-center justify-between mb-1">
                    <span class="text-[10px] font-mono px-1.5 py-0.2 bg-emerald-50 text-emerald-700 rounded">NGINX</span>
                    <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
                  </div>
                  <div class="text-xs font-bold text-slate-800">边缘接入网关</div>
                  <div class="text-[10px] font-mono text-slate-500 mt-1">RT: 42ms</div>
                </div>

                <div class="flex flex-col items-center text-[10px] text-slate-400 font-mono shrink-0">
                  <span>148ms</span>
                  <div class="w-10 h-0.5 bg-amber-400 my-0.5"></div>
                  <span class="text-amber-600">异常 0.88%</span>
                </div>

                <!-- Node 3: Spring Boot Apps (Stacked) -->
                <div class="flex flex-col gap-2.5 w-36">
                  <div onclick="openAppDetailDrawer('APP-ORD')" class="cursor-pointer bg-white border-2 border-amber-400 hover:shadow-md rounded-xl p-2.5 shadow-sm transition">
                    <div class="flex items-center justify-between">
                      <span class="text-[10px] font-mono text-amber-700 font-semibold">Spring Boot</span>
                      <span class="w-2 h-2 rounded-full bg-amber-500"></span>
                    </div>
                    <div class="text-xs font-bold text-slate-800 mt-0.5">订单核心服务</div>
                    <div class="text-[10px] font-mono text-slate-500 mt-0.5">RT 148ms · 错 0.88%</div>
                  </div>
                  <div onclick="openAppDetailDrawer('APP-PAY')" class="cursor-pointer bg-white border-2 border-red-500 hover:shadow-md rounded-xl p-2.5 shadow-sm transition">
                    <div class="flex items-center justify-between">
                      <span class="text-[10px] font-mono text-red-700 font-semibold">Gateway</span>
                      <span class="w-2 h-2 rounded-full bg-red-500 pulse-dot"></span>
                    </div>
                    <div class="text-xs font-bold text-slate-800 mt-0.5">统一支付网关</div>
                    <div class="text-[10px] font-mono text-red-600 mt-0.5">RT 412ms · 错 5.15%</div>
                  </div>
                </div>

                <div class="flex flex-col items-center text-[10px] text-slate-400 font-mono shrink-0">
                  <span>DB/Cache</span>
                  <div class="w-10 h-0.5 bg-red-400 my-0.5"></div>
                  <span class="text-red-500">慢SQL/堆积</span>
                </div>

                <!-- Node 4: Infra Dependencies (Redis / MySQL / Kafka) -->
                <div class="flex flex-col gap-2 w-36">
                  <div onclick="navigateTo('middlewares')" class="cursor-pointer bg-white border border-amber-300 hover:border-blue-400 rounded-lg px-2.5 py-2 shadow-sm flex items-center justify-between">
                    <div>
                      <div class="text-xs font-bold text-slate-800">Redis 集群</div>
                      <div class="text-[10px] font-mono text-slate-500">命中 99.4% · 1ms</div>
                    </div>
                    <span class="w-2 h-2 rounded-full bg-amber-500"></span>
                  </div>
                  <div onclick="navigateTo('databases')" class="cursor-pointer bg-white border border-red-300 hover:border-blue-400 rounded-lg px-2.5 py-2 shadow-sm flex items-center justify-between">
                    <div>
                      <div class="text-xs font-bold text-slate-800">MySQL 主库</div>
                      <div class="text-[10px] font-mono text-red-600">连接 92% · 14慢SQL</div>
                    </div>
                    <span class="w-2 h-2 rounded-full bg-red-500"></span>
                  </div>
                  <div onclick="navigateTo('middlewares')" class="cursor-pointer bg-white border border-amber-300 hover:border-blue-400 rounded-lg px-2.5 py-2 shadow-sm flex items-center justify-between">
                    <div>
                      <div class="text-xs font-bold text-slate-800">Kafka 消息队列</div>
                      <div class="text-[10px] font-mono text-amber-600">Lag 48.9k</div>
                    </div>
                    <span class="w-2 h-2 rounded-full bg-amber-500"></span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Selected Node Quick Info Strip -->
            <div id="topo-node-info" class="mt-3 px-3.5 py-2 rounded-lg bg-blue-50/70 border border-blue-100 text-xs text-slate-700 flex items-center justify-between">
              <span class="flex items-center gap-2">
                <i data-lucide="info" class="w-3.5 h-3.5 text-blue-600 shrink-0"></i>
                <span>提示：点击拓扑图中的任意应用或基础设施节点，可下钻查看实时资源指标与诊断详情。</span>
              </span>
              <button onclick="navigateTo('tracing')" class="text-blue-600 font-semibold hover:underline shrink-0 ml-2">查看全链路瀑布图 &rarr;</button>
            </div>
          </div>

          <!-- Real-time Anomaly Dynamic Feed -->
          <div class="xl:col-span-5 enterprise-card p-5 flex flex-col">
            <div class="flex items-center justify-between mb-3.5">
              <div>
                <h3 class="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <i data-lucide="zap" class="w-4 h-4 text-amber-500"></i>
                  实时异常动态
                </h3>
                <p class="text-xs text-slate-400 mt-0.5">先关注异常，点击条目快速定位根因与 Trace</p>
              </div>
              <button onclick="navigateTo('alerts')" class="text-xs font-medium text-[#2563EB] hover:underline">全部告警 &rarr;</button>
            </div>

            <div class="space-y-2.5 flex-1 overflow-y-auto max-h-[320px] pr-1">
              ${MockDB.anomalies.map(anm => {
                const isCrit = anm.severity === 'CRITICAL';
                return `
                  <div onclick="openAnomalyDetailDrawer('${anm.id}')" class="p-3 rounded-lg border ${isCrit ? 'border-red-200/80 bg-red-50/25 hover:bg-red-50/50' : 'border-slate-200/90 bg-white hover:bg-slate-50'} cursor-pointer transition">
                    <div class="flex items-center justify-between gap-2 mb-1">
                      <div class="flex items-center gap-1.5 min-w-0">
                        ${renderStatusBadge(anm.severity, anm.type)}
                        <span class="text-xs font-semibold text-slate-800 truncate">${anm.appName}</span>
                      </div>
                      <span class="text-[11px] font-mono text-slate-400 shrink-0">${anm.time}</span>
                    </div>
                    <p class="text-xs text-slate-600 line-clamp-2 leading-relaxed">${anm.summary}</p>
                    <div class="flex items-center justify-between mt-2 pt-1.5 border-t border-slate-100 text-[11px]">
                      <span class="font-mono text-slate-400 truncate max-w-[180px]">${anm.target}</span>
                      <span class="font-medium ${anm.status === '已恢复' ? 'text-emerald-600' : anm.status === '处理中' ? 'text-blue-600' : 'text-amber-600'}">${anm.status}</span>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>

        <!-- 3. Resource & Telemetry Trends (ECharts) -->
        <div class="enterprise-card p-5">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 class="text-sm font-bold text-slate-900 flex items-center gap-2">
                <i data-lucide="bar-chart-3" class="w-4 h-4 text-[#2563EB]"></i>
                资源与核心指标运行概览
              </h3>
              <p class="text-xs text-slate-400 mt-0.5">当前时间范围：<span class="text-slate-600 font-medium">${AppState.timeRange}</span> · 支持悬浮查看精确采样点</p>
            </div>
            <div class="flex items-center gap-1.5 text-xs">
              <span class="text-slate-400">快速切换窗口:</span>
              ${['15m', '1h', '6h', '24h', '7d'].map(t => `
                <button onclick="setTimeRange('${t}')" class="px-2 py-0.5 rounded border text-xs ${AppState.timeRange === t ? 'bg-blue-50 border-blue-200 text-blue-700 font-semibold' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}">${t}</button>
              `).join('')}
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <div class="border border-slate-100 rounded-lg p-3 bg-slate-50/40">
              <div class="text-xs font-semibold text-slate-700 mb-1 flex justify-between">
                <span>CPU & 内存使用率趋势</span>
                <span class="font-mono text-amber-600">78.4% / 82.1%</span>
              </div>
              <div id="chart-cpu-mem" class="h-44 w-full"></div>
            </div>
            <div class="border border-slate-100 rounded-lg p-3 bg-slate-50/40">
              <div class="text-xs font-semibold text-slate-700 mb-1 flex justify-between">
                <span>接口请求量 (QPS) 与错误量</span>
                <span class="font-mono text-blue-600">18.6k /s</span>
              </div>
              <div id="chart-api-qps" class="h-44 w-full"></div>
            </div>
            <div class="border border-slate-100 rounded-lg p-3 bg-slate-50/40">
              <div class="text-xs font-semibold text-slate-700 mb-1 flex justify-between">
                <span>数据库连接数 & Redis命中率</span>
                <span class="font-mono text-emerald-600">99.42%</span>
              </div>
              <div id="chart-db-redis" class="h-44 w-full"></div>
            </div>
            <div class="border border-slate-100 rounded-lg p-3 bg-slate-50/40">
              <div class="text-xs font-semibold text-slate-700 mb-1 flex justify-between">
                <span>Kafka MQ 消息堆积量 (Lag)</span>
                <span class="font-mono text-red-600">48,920</span>
              </div>
              <div id="chart-mq-lag" class="h-44 w-full"></div>
            </div>
          </div>
        </div>

        <!-- 4. Application Runtime Status Table -->
        <div class="enterprise-card overflow-hidden">
          <div class="p-5 border-b border-[#E4E7ED] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 class="text-sm font-bold text-slate-900">应用运行状态总览</h3>
              <p class="text-xs text-slate-400 mt-0.5">多应用统一健康视图（点击任意应用行进入 JVM / 线程池 / 接口调用详情）</p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <select onchange="navigateTo('overview', this.value ? { status: this.value, label: STATUS_MAP[this.value].label } : null)" class="text-xs border border-[#E4E7ED] rounded-lg px-2.5 py-1.5 bg-white text-slate-700">
                <option value="">全部状态</option>
                <option value="CRITICAL" ${AppState.presetFilter?.status === 'CRITICAL' ? 'selected' : ''}>严重 (Critical)</option>
                <option value="WARNING" ${AppState.presetFilter?.status === 'WARNING' ? 'selected' : ''}>警告 (Warning)</option>
                <option value="NORMAL" ${AppState.presetFilter?.status === 'NORMAL' ? 'selected' : ''}>正常 (Normal)</option>
              </select>
              <button onclick="navigateTo('apps')" class="px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-medium transition">
                进入应用监控中心
              </button>
            </div>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-slate-50/80 border-b border-[#E4E7ED] text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  <th class="py-3 px-4">应用名称 / 编码</th>
                  <th class="py-3 px-4">所属系统域</th>
                  <th class="py-3 px-4">环境</th>
                  <th class="py-3 px-4">运行状态</th>
                  <th class="py-3 px-4">CPU / 内存</th>
                  <th class="py-3 px-4">接口成功率</th>
                  <th class="py-3 px-4">平均耗时</th>
                  <th class="py-3 px-4">最近心跳</th>
                  <th class="py-3 px-4 text-right">未处理告警</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-xs">
                ${apps.map(app => `
                  <tr onclick="openAppDetailDrawer('${app.id}')" class="hover:bg-blue-50/40 cursor-pointer transition">
                    <td class="py-3.5 px-4">
                      <div class="font-bold text-slate-900">${app.name}</div>
                      <div class="font-mono text-[11px] text-slate-400">${app.code}</div>
                    </td>
                    <td class="py-3.5 px-4 text-slate-600">${app.group}</td>
                    <td class="py-3.5 px-4"><span class="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[11px] font-medium">${app.env}</span></td>
                    <td class="py-3.5 px-4">${renderStatusBadge(app.status)}</td>
                    <td class="py-3.5 px-4 font-mono">
                      <span class="${app.cpu > 85 ? 'text-red-600 font-bold' : app.cpu > 70 ? 'text-amber-600 font-semibold' : 'text-slate-700'}">${app.cpu}%</span>
                      <span class="text-slate-300 mx-1">/</span>
                      <span class="${app.mem > 85 ? 'text-red-600 font-bold' : app.mem > 75 ? 'text-amber-600 font-semibold' : 'text-slate-700'}">${app.mem}%</span>
                    </td>
                    <td class="py-3.5 px-4 font-mono font-semibold ${app.apiSuccess < 98 ? 'text-red-600' : 'text-emerald-600'}">${app.apiSuccess}%</td>
                    <td class="py-3.5 px-4 font-mono text-slate-700">${app.avgRt} ms</td>
                    <td class="py-3.5 px-4 text-slate-500">${app.heartbeat}</td>
                    <td class="py-3.5 px-4 text-right">
                      ${app.alerts > 0
                        ? `<span class="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-mono font-bold">${app.alerts}</span>`
                        : `<span class="text-slate-400 font-mono">0</span>`}
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    function inspectTopoNode(title, status, details) {
      const box = document.getElementById('topo-node-info');
      if (!box) return;
      box.innerHTML = `
        <div class="flex items-center gap-2.5">
          ${renderStatusBadge(status)}
          <span class="font-bold text-slate-900">${title}</span>
          <span class="text-slate-600 font-mono">${details}</span>
        </div>
        <button onclick="navigateTo('tracing')" class="text-blue-600 font-semibold hover:underline shrink-0 ml-2">追踪调用链 &rarr;</button>
      `;
    }

    function initOverviewCharts() {
      const factor = AppState.timeRange === '15m' ? 0.95 : AppState.timeRange === '7d' ? 1.08 : 1.0;
      const times = ['10:50', '11:00', '11:10', '11:20', '11:30', '11:40'];

      const makeChart = (domId, option) => {
        const el = document.getElementById(domId);
        if (!el) return;
        const chart = echarts.init(el);
        chart.setOption(option);
        AppState.chartInstances.push(chart);
      };

      const baseGrid = { top: 18, right: 10, bottom: 20, left: 34 };
      const baseAxis = { axisLine: { lineStyle: { color: '#E2E8F0' } }, axisLabel: { color: '#64748B', fontSize: 10 } };

      // 1. CPU & Mem
      makeChart('chart-cpu-mem', {
        tooltip: { trigger: 'axis' },
        grid: baseGrid,
        xAxis: { type: 'category', data: times, ...baseAxis },
        yAxis: { type: 'value', max: 100, splitLine: { lineStyle: { color: '#F1F5F9' } }, ...baseAxis },
        series: [
          { name: 'CPU%', type: 'line', smooth: true, showSymbol: false, itemStyle: { color: '#2563EB' }, areaStyle: { color: 'rgba(37,99,235,0.08)' }, data: [52, 58, 64, 71, 76, 78.4].map(v => +(v * factor).toFixed(1)) },
          { name: '内存%', type: 'line', smooth: true, showSymbol: false, itemStyle: { color: '#F59E0B' }, data: [68, 70, 74, 78, 80, 82.1] }
        ]
      });

      // 2. API QPS & Error
      makeChart('chart-api-qps', {
        tooltip: { trigger: 'axis' },
        grid: { ...baseGrid, left: 40 },
        xAxis: { type: 'category', data: times, ...baseAxis },
        yAxis: { type: 'value', splitLine: { lineStyle: { color: '#F1F5F9' } }, ...baseAxis },
        series: [
          { name: '请求量', type: 'bar', barWidth: 10, itemStyle: { color: '#3B82F6', borderRadius: [3, 3, 0, 0] }, data: [14200, 15100, 16800, 17900, 18400, 18650] },
          { name: '异常量', type: 'line', smooth: true, itemStyle: { color: '#EF4444' }, data: [120, 145, 210, 480, 890, 940] }
        ]
      });

      // 3. DB Connections & Redis Hit Rate
      makeChart('chart-db-redis', {
        tooltip: { trigger: 'axis' },
        grid: { ...baseGrid, left: 38 },
        xAxis: { type: 'category', data: times, ...baseAxis },
        yAxis: { type: 'value', splitLine: { lineStyle: { color: '#F1F5F9' } }, ...baseAxis },
        series: [
          { name: 'DB活跃连接', type: 'line', smooth: true, showSymbol: false, itemStyle: { color: '#8B5CF6' }, data: [310, 340, 390, 425, 450, 460] },
          { name: 'Redis命中率%', type: 'line', smooth: true, showSymbol: false, itemStyle: { color: '#10B981' }, data: [99.6, 99.5, 99.1, 99.3, 99.4, 99.42] }
        ]
      });

      // 4. MQ Lag
      makeChart('chart-mq-lag', {
        tooltip: { trigger: 'axis' },
        grid: { ...baseGrid, left: 42 },
        xAxis: { type: 'category', data: times, ...baseAxis },
        yAxis: { type: 'value', splitLine: { lineStyle: { color: '#F1F5F9' } }, ...baseAxis },
        series: [
          { name: 'Kafka Lag', type: 'line', smooth: true, itemStyle: { color: '#EF4444' }, areaStyle: { color: 'rgba(239,68,68,0.1)' }, data: [4200, 8900, 19500, 31200, 42100, 48920] }
        ]
      });
    }

    /* ---------------- 5.2 应用监控 (APPLICATION MONITORING) ---------------- */
    function renderAppsPage() {
      const apps = getFilteredApps();
      return `
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 class="text-lg font-bold text-slate-900">应用运行监控</h1>
            <p class="text-xs text-slate-500 mt-0.5">支持 JVM 堆内存/GC、线程池队列、接口吞吐、异常堆栈与上下游依赖深度诊断</p>
          </div>
          <div class="flex items-center gap-2">
            <button onclick="switchDomain('config'); navigateTo('cfg-apps')" class="px-3 py-1.5 rounded-lg border border-[#E4E7ED] bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 flex items-center gap-1.5">
              <i data-lucide="settings" class="w-3.5 h-3.5"></i> 管理接入应用
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          ${apps.map(app => `
            <div onclick="openAppDetailDrawer('${app.id}')" class="enterprise-card enterprise-card-hover p-5 cursor-pointer flex flex-col justify-between">
              <div>
                <div class="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <div class="flex items-center gap-2">
                      <span class="font-bold text-slate-900 text-sm">${app.name}</span>
                      <span class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">${app.env}</span>
                    </div>
                    <div class="font-mono text-xs text-slate-400 mt-0.5">${app.code} · ${app.type}</div>
                  </div>
                  ${renderStatusBadge(app.status)}
                </div>

                <p class="text-xs text-slate-500 line-clamp-2 mb-4">${app.desc}</p>

                <!-- Key Telemetry Bars -->
                <div class="space-y-2.5 text-xs">
                  <div>
                    <div class="flex justify-between mb-1">
                      <span class="text-slate-500">CPU / JVM Heap</span>
                      <span class="font-mono font-semibold text-slate-700">${app.cpu}% / ${app.jvm.heapUsed}G (${Math.round(app.jvm.heapUsed/app.jvm.heapMax*100)}%)</span>
                    </div>
                    <div class="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div class="h-full ${app.cpu > 85 ? 'bg-red-500' : app.cpu > 70 ? 'bg-amber-500' : 'bg-blue-600'}" style="width: ${app.cpu}%"></div>
                    </div>
                  </div>
                  <div class="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-center">
                    <div class="bg-slate-50 rounded-lg p-2">
                      <div class="text-[10px] text-slate-400">接口成功率</div>
                      <div class="font-mono font-bold mt-0.5 ${app.apiSuccess < 98 ? 'text-red-600' : 'text-emerald-600'}">${app.apiSuccess}%</div>
                    </div>
                    <div class="bg-slate-50 rounded-lg p-2">
                      <div class="text-[10px] text-slate-400">平均耗时</div>
                      <div class="font-mono font-bold text-slate-800 mt-0.5">${app.avgRt}ms</div>
                    </div>
                    <div class="bg-slate-50 rounded-lg p-2">
                      <div class="text-[10px] text-slate-400">活跃线程</div>
                      <div class="font-mono font-bold text-slate-800 mt-0.5">${app.jvm.activeThreads}/${app.jvm.threads}</div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span class="text-slate-400">负责人: <strong class="text-slate-600 font-medium">${app.owner}</strong></span>
                <span class="text-[#2563EB] font-semibold flex items-center gap-1">深度诊断详情 <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i></span>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    /* ---------------- 5.3 服务器监控 (SERVER MONITORING) ---------------- */
    function renderServersPage() {
      return `
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 class="text-lg font-bold text-slate-900">服务器与操作系统监控</h1>
            <p class="text-xs text-slate-500 mt-0.5">覆盖物理机、云主机及容器宿主机的 CPU 负载、内存、磁盘 I/O 与网络吞吐</p>
          </div>
          <span class="text-xs text-slate-500 bg-white px-3 py-1.5 rounded-lg border border-[#E4E7ED]">采集代理: Node Exporter + Zabbix Agent</span>
        </div>

        <div class="enterprise-card overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-slate-50 border-b border-[#E4E7ED] text-[11px] font-semibold text-slate-500 uppercase">
                  <th class="py-3 px-4">主机名 / IP 地址</th>
                  <th class="py-3 px-4">操作系统 / 规格</th>
                  <th class="py-3 px-4">承载应用</th>
                  <th class="py-3 px-4">状态</th>
                  <th class="py-3 px-4">CPU 使用率</th>
                  <th class="py-3 px-4">内存使用率</th>
                  <th class="py-3 px-4">磁盘使用率</th>
                  <th class="py-3 px-4">系统负载 (1/5/15m)</th>
                  <th class="py-3 px-4">网络进出流量</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-xs">
                ${MockDB.servers.map(s => `
                  <tr onclick="openServerDetailDrawer('${s.id}')" class="hover:bg-blue-50/40 cursor-pointer transition">
                    <td class="py-3.5 px-4">
                      <div class="font-bold text-slate-900">${s.hostname}</div>
                      <div class="font-mono text-[11px] text-slate-400">${s.ip}</div>
                    </td>
                    <td class="py-3.5 px-4">
                      <div class="text-slate-700">${s.os}</div>
                      <div class="text-[11px] font-mono text-slate-400">${s.cores}</div>
                    </td>
                    <td class="py-3.5 px-4 font-medium text-slate-700">${s.app}</td>
                    <td class="py-3.5 px-4">${renderStatusBadge(s.status)}</td>
                    <td class="py-3.5 px-4 font-mono font-semibold ${s.cpu > 85 ? 'text-red-600' : s.cpu > 75 ? 'text-amber-600' : 'text-slate-700'}">${s.cpu}%</td>
                    <td class="py-3.5 px-4 font-mono font-semibold ${s.mem > 85 ? 'text-red-600' : 'text-slate-700'}">${s.mem}%</td>
                    <td class="py-3.5 px-4 font-mono ${s.disk > 80 ? 'text-amber-600 font-semibold' : 'text-slate-700'}">${s.disk}%</td>
                    <td class="py-3.5 px-4 font-mono text-slate-600">${s.load}</td>
                    <td class="py-3.5 px-4 font-mono text-[11px] text-slate-600">&darr; ${s.netIn} / &uarr; ${s.netOut}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    /* ---------------- 5.4 数据库监控 (DATABASE MONITORING) ---------------- */
    function renderDatabasesPage() {
      return `
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 class="text-lg font-bold text-slate-900">数据库运行监控</h1>
            <p class="text-xs text-slate-500 mt-0.5">支持 MySQL、PostgreSQL、达梦 DM8、人大金仓 KingbaseES、Oracle，严格区分<strong>数据库实例指标</strong>与<strong>应用侧连接池指标</strong></p>
          </div>
        </div>

        <div class="space-y-4">
          ${MockDB.databases.map(db => `
            <div class="enterprise-card p-5">
              <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs">DB</div>
                  <div>
                    <div class="flex items-center gap-2">
                      <span class="font-bold text-slate-900 text-sm">${db.name}</span>
                      <span class="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-100 text-[11px] font-semibold">${db.engine}</span>
                      ${renderStatusBadge(db.status)}
                    </div>
                    <div class="text-xs text-slate-400 mt-0.5">归属应用: <span class="text-slate-700 font-medium">${db.app}</span> · 存储容量: ${db.instance.spaceTotal} (已用 ${db.instance.spaceUsedPct}%)</div>
                  </div>
                </div>
                <button onclick="showToast('已触发 ${db.name} 慢SQL与锁等待实时快照采集', 'info')" class="px-3 py-1.5 rounded-lg border border-[#E4E7ED] hover:bg-slate-50 text-xs font-medium text-slate-700">
                  刷新实例快照
                </button>
              </div>

              <!-- Strict Separation: Instance Metrics vs App Connection Pool Metrics -->
              <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-4">
                <!-- Left 8 Cols: Database Instance Metrics -->
                <div class="lg:col-span-8 bg-slate-50/70 border border-slate-200/70 rounded-xl p-4">
                  <div class="text-xs font-bold text-slate-800 mb-3 flex items-center gap-1.5">
                    <i data-lucide="database" class="w-3.5 h-3.5 text-blue-600"></i>
                    数据库实例侧指标 (Database Server Instance)
                  </div>
                  <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div class="bg-white p-2.5 rounded-lg border border-slate-100">
                      <div class="text-[11px] text-slate-400">当前 / 最大连接数</div>
                      <div class="font-mono font-bold text-slate-800 mt-0.5">${db.instance.activeConn} / ${db.instance.maxConn}</div>
                    </div>
                    <div class="bg-white p-2.5 rounded-lg border border-slate-100">
                      <div class="text-[11px] text-slate-400">慢 SQL 数量</div>
                      <div class="font-mono font-bold mt-0.5 ${db.instance.slowSql > 5 ? 'text-red-600' : 'text-slate-800'}">${db.instance.slowSql} 条/分</div>
                    </div>
                    <div class="bg-white p-2.5 rounded-lg border border-slate-100">
                      <div class="text-[11px] text-slate-400">SQL 平均执行时间</div>
                      <div class="font-mono font-bold text-slate-800 mt-0.5">${db.instance.avgSqlMs} ms</div>
                    </div>
                    <div class="bg-white p-2.5 rounded-lg border border-slate-100">
                      <div class="text-[11px] text-slate-400">主从同步延迟</div>
                      <div class="font-mono font-bold mt-0.5 ${db.instance.replLagMs > 100 ? 'text-amber-600' : 'text-emerald-600'}">${db.instance.replLagMs} ms</div>
                    </div>
                    <div class="bg-white p-2.5 rounded-lg border border-slate-100">
                      <div class="text-[11px] text-slate-400">事务提交 TPS</div>
                      <div class="font-mono font-bold text-slate-800 mt-0.5">${db.instance.tps} /s</div>
                    </div>
                    <div class="bg-white p-2.5 rounded-lg border border-slate-100">
                      <div class="text-[11px] text-slate-400">锁等待 / 死锁数</div>
                      <div class="font-mono font-bold mt-0.5 ${db.instance.deadlocks > 0 ? 'text-red-600' : 'text-slate-800'}">${db.instance.lockWaits} / ${db.instance.deadlocks}</div>
                    </div>
                    <div class="bg-white p-2.5 rounded-lg border border-slate-100">
                      <div class="text-[11px] text-slate-400">查询失败率</div>
                      <div class="font-mono font-bold text-slate-800 mt-0.5">${db.instance.failRate}</div>
                    </div>
                    <div class="bg-white p-2.5 rounded-lg border border-slate-100">
                      <div class="text-[11px] text-slate-400">表空间使用率</div>
                      <div class="font-mono font-bold text-slate-800 mt-0.5">${db.instance.spaceUsedPct}%</div>
                    </div>
                  </div>
                </div>

                <!-- Right 4 Cols: Application Connection Pool Metrics -->
                <div class="lg:col-span-4 bg-blue-50/40 border border-blue-100 rounded-xl p-4">
                  <div class="text-xs font-bold text-blue-900 mb-3 flex items-center justify-between">
                    <span class="flex items-center gap-1.5"><i data-lucide="git-merge" class="w-3.5 h-3.5 text-blue-600"></i> 应用侧连接池指标</span>
                    <span class="font-mono text-[10px] px-1.5 py-0.5 rounded bg-blue-100 text-blue-700">${db.pool.poolType}</span>
                  </div>
                  <div class="space-y-2.5 text-xs">
                    <div class="flex justify-between items-center bg-white px-3 py-2 rounded-lg border border-blue-100/80">
                      <span class="text-slate-500">活跃 / 空闲 / 最大连接</span>
                      <span class="font-mono font-bold text-slate-800">${db.pool.active} / ${db.pool.idle} / ${db.pool.max}</span>
                    </div>
                    <div class="flex justify-between items-center bg-white px-3 py-2 rounded-lg border border-blue-100/80">
                      <span class="text-slate-500">获取连接平均等待时间</span>
                      <span class="font-mono font-bold ${db.pool.avgWaitMs > 100 ? 'text-red-600' : 'text-emerald-600'}">${db.pool.avgWaitMs} ms</span>
                    </div>
                    <div class="flex justify-between items-center bg-white px-3 py-2 rounded-lg border border-blue-100/80">
                      <span class="text-slate-500">等待获取线程数 (Pending)</span>
                      <span class="font-mono font-bold ${db.pool.pendingThreads > 0 ? 'text-amber-600' : 'text-slate-700'}">${db.pool.pendingThreads}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    /* ---------------- 5.5 中间件监控 (MIDDLEWARE MONITORING) ---------------- */
    function renderMiddlewaresPage() {
      const types = ['ALL', 'Redis', 'Kafka', 'RabbitMQ', 'RocketMQ', 'Nginx', 'Elasticsearch', 'Zookeeper'];
      const list = AppState.activeMwTab === 'ALL'
        ? MockDB.middlewares
        : MockDB.middlewares.filter(m => m.type === AppState.activeMwTab);

      return `
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 class="text-lg font-bold text-slate-900">中间件运行监控</h1>
            <p class="text-xs text-slate-500 mt-0.5">针对缓存、消息队列、反向代理与搜索引擎展示专属核心指标</p>
          </div>
          <div class="flex flex-wrap gap-1.5">
            ${types.map(t => `
              <button onclick="AppState.activeMwTab='${t}'; renderCurrentPage()" class="px-3 py-1.5 rounded-lg text-xs font-medium border transition ${AppState.activeMwTab === t ? 'bg-[#2563EB] text-white border-[#2563EB]' : 'bg-white text-slate-600 border-[#E4E7ED] hover:bg-slate-50'}">
                ${t === 'ALL' ? '全部中间件' : t}
              </button>
            `).join('')}
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${list.map(mw => `
            <div class="enterprise-card p-5">
              <div class="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                <div class="flex items-center gap-2.5">
                  <span class="px-2.5 py-1 rounded-md bg-slate-900 text-white font-mono text-xs font-bold">${mw.type}</span>
                  <div>
                    <div class="font-bold text-slate-900 text-sm">${mw.name}</div>
                    <div class="text-[11px] text-slate-400">关联服务: ${mw.app}</div>
                  </div>
                </div>
                ${renderStatusBadge(mw.status)}
              </div>

              <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                ${Object.entries(mw.metrics).map(([k, v]) => `
                  <div class="p-2.5 rounded-lg bg-slate-50/80 border border-slate-100">
                    <div class="text-[11px] text-slate-400">${k}</div>
                    <div class="font-mono font-semibold text-slate-800 mt-0.5 truncate" title="${v}">${v}</div>
                  </div>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    /* ---------------- 5.6 接口监控与拨测 (API MONITORING) ---------------- */
    function renderApisPage() {
      return `
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 class="text-lg font-bold text-slate-900">HTTP 与业务接口监控</h1>
            <p class="text-xs text-slate-500 mt-0.5">监控接口吞吐量、P95/P99 延迟、HTTP 状态码与业务错误码分布，支持在线接口探测断言</p>
          </div>
          <button onclick="openApiProbeModal()" class="px-3.5 py-2 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition">
            <i data-lucide="play" class="w-3.5 h-3.5"></i> 新建 / 立即执行接口探测
          </button>
        </div>

        <!-- Status Code Distribution Chart -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div class="lg:col-span-2 enterprise-card p-5">
            <h3 class="text-xs font-bold text-slate-800 mb-2">核心接口 P50 / P95 / P99 响应时间对比 (ms)</h3>
            <div id="chart-api-latency" class="h-48 w-full"></div>
          </div>
          <div class="enterprise-card p-5">
            <h3 class="text-xs font-bold text-slate-800 mb-2">今日 HTTP 状态码 & 业务码分布</h3>
            <div id="chart-api-codes" class="h-48 w-full"></div>
          </div>
        </div>

        <!-- API Table -->
        <div class="enterprise-card overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-slate-50 border-b border-[#E4E7ED] text-[11px] font-semibold text-slate-500 uppercase">
                  <th class="py-3 px-4">接口名称 / 请求路径</th>
                  <th class="py-3 px-4">所属应用</th>
                  <th class="py-3 px-4">状态</th>
                  <th class="py-3 px-4">总请求 / 失败</th>
                  <th class="py-3 px-4">成功率</th>
                  <th class="py-3 px-4">Avg / P95 / P99</th>
                  <th class="py-3 px-4">错误码分布摘要</th>
                  <th class="py-3 px-4 text-right">操作</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-xs">
                ${MockDB.apis.map(api => `
                  <tr class="hover:bg-slate-50/80 transition">
                    <td class="py-3.5 px-4">
                      <div class="font-bold text-slate-900">${api.name}</div>
                      <div class="flex items-center gap-1.5 mt-0.5">
                        <span class="px-1.5 py-0.2 rounded font-mono text-[10px] font-bold ${api.method === 'POST' ? 'bg-blue-50 text-blue-700' : 'bg-emerald-50 text-emerald-700'}">${api.method}</span>
                        <span class="font-mono text-[11px] text-slate-500">${api.url}</span>
                      </div>
                    </td>
                    <td class="py-3.5 px-4 text-slate-700">${api.app}</td>
                    <td class="py-3.5 px-4">${renderStatusBadge(api.status)}</td>
                    <td class="py-3.5 px-4 font-mono">
                      <span class="text-slate-800">${api.total.toLocaleString()}</span>
                      <span class="text-slate-300 mx-1">/</span>
                      <span class="${api.fail > 1000 ? 'text-red-600 font-bold' : 'text-slate-500'}">${api.fail.toLocaleString()}</span>
                    </td>
                    <td class="py-3.5 px-4 font-mono font-bold ${api.successRate < 98 ? 'text-red-600' : 'text-emerald-600'}">${api.successRate}%</td>
                    <td class="py-3.5 px-4 font-mono text-slate-700">${api.avgRt} / ${api.p95} / <span class="${api.p99 > 1000 ? 'text-red-600 font-bold' : ''}">${api.p99}ms</span></td>
                    <td class="py-3.5 px-4 text-[11px] text-slate-500 max-w-[200px] truncate" title="${api.bizCodes}">${api.bizCodes}</td>
                    <td class="py-3.5 px-4 text-right space-x-2">
                      <button onclick="openApiProbeModal('${api.id}')" class="text-blue-600 hover:underline font-medium">探测测试</button>
                      <button onclick="navigateTo('tracing')" class="text-slate-500 hover:text-slate-800 font-medium">追踪Trace</button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    function initApiCharts() {
      const latEl = document.getElementById('chart-api-latency');
      const codeEl = document.getElementById('chart-api-codes');
      if (latEl) {
        const c1 = echarts.init(latEl);
        c1.setOption({
          tooltip: { trigger: 'axis' },
          legend: { top: 0, textStyle: { fontSize: 11 } },
          grid: { top: 30, right: 16, bottom: 24, left: 45 },
          xAxis: { type: 'category', data: ['支付下单', '创建订单', '小时结算', '令牌校验', '库存查询'], axisLabel: { fontSize: 11, color: '#64748B' } },
          yAxis: { type: 'value', axisLabel: { fontSize: 10, color: '#64748B' }, splitLine: { lineStyle: { color: '#F1F5F9' } } },
          series: [
            { name: 'Avg (ms)', type: 'bar', data: [412, 148, 86, 18, 29], itemStyle: { color: '#3B82F6' } },
            { name: 'P95 (ms)', type: 'bar', data: [1180, 320, 140, 34, 62], itemStyle: { color: '#F59E0B' } },
            { name: 'P99 (ms)', type: 'bar', data: [2480, 540, 210, 58, 110], itemStyle: { color: '#EF4444' } }
          ]
        });
        AppState.chartInstances.push(c1);
      }
      if (codeEl) {
        const c2 = echarts.init(codeEl);
        c2.setOption({
          tooltip: { trigger: 'item' },
          series: [{
            type: 'pie', radius: ['45%', '72%'],
            label: { fontSize: 11, formatter: '{b}: {d}%' },
            data: [
              { value: 98.4, name: 'HTTP 200 正常', itemStyle: { color: '#10B981' } },
              { value: 0.9, name: '业务码超时/异常', itemStyle: { color: '#F59E0B' } },
              { value: 0.7, name: 'HTTP 502/504', itemStyle: { color: '#EF4444' } }
            ]
          }]
        });
        AppState.chartInstances.push(c2);
      }
    }

    /* ---------------- 5.7 数据质量监控 (DATA QUALITY - SIGNATURE FEATURE) ---------------- */
    function renderDataQualityPage() {
      const ruleTypes = [
        '空值检测', '空白字符串检测', '必填字段缺失', '数值范围检测',
        '数据格式检测', '数据重复检测', '数据更新时间检测', '数据数量异常检测',
        '数据突变检测', '数据一致性检测', '数据完整性检测', '自定义表达式检测'
      ];

      return `
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div class="flex items-center gap-2">
              <h1 class="text-lg font-bold text-slate-900">业务数据质量监控</h1>
              <span class="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-[11px] font-semibold">核心特色引擎</span>
            </div>
            <p class="text-xs text-slate-500 mt-0.5">严格区分<strong>技术可用性 (HTTP 200)</strong> 与 <strong>业务数据健康度</strong>，支持 12 类数据质量校验模型与原始报文留存</p>
          </div>
          <button onclick="openCreateDqRuleModal()" class="px-3.5 py-2 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm">
            <i data-lucide="plus" class="w-4 h-4"></i> 新建数据质量规则
          </button>
        </div>

        <!-- 12 Supported Rule Types Matrix Banner -->
        <div class="enterprise-card p-4 bg-slate-50/60">
          <div class="text-xs font-semibold text-slate-700 mb-2">已内置 12 类全链路数据质量检测算子：</div>
          <div class="flex flex-wrap gap-1.5">
            ${ruleTypes.map((rt, idx) => `
              <span class="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-[11px] text-slate-700 font-medium">
                <span class="text-blue-600 font-mono mr-1">${String(idx+1).padStart(2,'0')}</span>${rt}
              </span>
            `).join('')}
          </div>
        </div>

        <!-- Data Quality Rules & Live Inspection Table -->
        <div class="enterprise-card overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-slate-50 border-b border-[#E4E7ED] text-[11px] font-semibold text-slate-500 uppercase">
                  <th class="py-3 px-4">规则编号 / 名称</th>
                  <th class="py-3 px-4">规则类型</th>
                  <th class="py-3 px-4">监控对象 & 检测字段</th>
                  <th class="py-3 px-4">技术状态 vs 业务数据结论</th>
                  <th class="py-3 px-4">级别</th>
                  <th class="py-3 px-4">执行周期</th>
                  <th class="py-3 px-4 text-right">诊断操作</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-xs">
                ${MockDB.dqRules.map(r => `
                  <tr onclick="openDqDetailDrawer('${r.id}')" class="hover:bg-blue-50/40 cursor-pointer transition">
                    <td class="py-3.5 px-4">
                      <div class="font-bold text-slate-900">${r.name}</div>
                      <div class="font-mono text-[11px] text-slate-400">${r.id} · 最近检测 ${r.lastCheck}</div>
                    </td>
                    <td class="py-3.5 px-4">
                      <span class="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-100 text-[11px] font-medium">${r.ruleType}</span>
                    </td>
                    <td class="py-3.5 px-4">
                      <div class="font-mono text-slate-700 text-[11px]">${r.target}</div>
                      <div class="font-mono text-blue-600 text-[11px] mt-0.5">字段: ${r.field}</div>
                    </td>
                    <td class="py-3.5 px-4">
                      <div class="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 mb-1">
                        技术: ${r.techStatus}
                      </div>
                      <div class="font-medium ${r.status === 'NORMAL' ? 'text-slate-600' : 'text-red-600'}">${r.bizStatus}</div>
                    </td>
                    <td class="py-3.5 px-4">${renderStatusBadge(r.status)}</td>
                    <td class="py-3.5 px-4 text-slate-600">${r.cycle}</td>
                    <td class="py-3.5 px-4 text-right">
                      <button class="px-2.5 py-1 rounded bg-blue-50 text-blue-700 hover:bg-blue-100 font-semibold text-xs">查看原始报文</button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    /* ---------------- 5.8 链路追踪 (DISTRIBUTED TRACING) ---------------- */
    function renderTracingPage() {
      const currentTrace = MockDB.traces.find(t => t.traceId === AppState.selectedTraceId) || MockDB.traces[0];
      const maxDur = currentTrace.duration || 1;

      const spanColors = {
        HTTP: 'bg-blue-500',
        APP: 'bg-indigo-500',
        RPC: 'bg-cyan-500',
        REDIS: 'bg-amber-500',
        DB: 'bg-purple-600',
        MQ: 'bg-emerald-500'
      };

      return `
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 class="text-lg font-bold text-slate-900">全链路调用追踪 (Distributed Tracing)</h1>
            <p class="text-xs text-slate-500 mt-0.5">基于 OpenTelemetry / SkyWalking 协议还原跨微服务、数据库、Redis 与消息队列调用瀑布图</p>
          </div>
          <div class="flex items-center gap-2">
            <input id="trace-search-box" type="text" placeholder="输入 TraceId 精确检索..." class="px-3 py-1.5 text-xs bg-white border border-[#E4E7ED] rounded-lg w-56 font-mono focus:outline-none focus:border-blue-600" />
            <button onclick="showToast('已更新调用链检索结果', 'info')" class="px-3 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-medium">查询链路</button>
          </div>
        </div>

        <div class="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <!-- Left 4 Cols: Trace List -->
          <div class="xl:col-span-4 enterprise-card p-4 space-y-2.5">
            <div class="text-xs font-bold text-slate-700 pb-2 border-b border-slate-100 flex justify-between">
              <span>最近采样调用链 (${MockDB.traces.length})</span>
              <span class="text-slate-400 font-normal">点击切换瀑布图</span>
            </div>
            ${MockDB.traces.map(tr => {
              const active = tr.traceId === currentTrace.traceId;
              return `
                <div onclick="AppState.selectedTraceId='${tr.traceId}'; renderCurrentPage()" class="p-3 rounded-lg border cursor-pointer transition ${active ? 'border-blue-500 bg-blue-50/40' : 'border-slate-200 hover:bg-slate-50'}">
                  <div class="flex items-center justify-between mb-1">
                    ${renderStatusBadge(tr.status)}
                    <span class="font-mono text-xs font-bold ${tr.duration > 1000 ? 'text-red-600' : 'text-slate-800'}">${tr.duration} ms</span>
                  </div>
                  <div class="font-mono text-xs font-semibold text-slate-900 truncate mt-1">${tr.api}</div>
                  <div class="flex items-center justify-between text-[11px] text-slate-400 mt-1.5 font-mono">
                    <span>${tr.traceId}</span>
                    <span>${tr.spansCount} Spans</span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>

          <!-- Right 8 Cols: Waterfall Visualization -->
          <div class="xl:col-span-8 enterprise-card p-5">
            <div class="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-100">
              <div>
                <div class="flex items-center gap-2">
                  <span class="font-mono text-sm font-bold text-slate-900">${currentTrace.traceId}</span>
                  ${renderStatusBadge(currentTrace.status)}
                </div>
                <div class="text-xs text-slate-500 mt-0.5">入口接口: <span class="font-mono text-slate-800">${currentTrace.api}</span> · 起始时间: ${currentTrace.startTime}</div>
              </div>
              <div class="text-right font-mono">
                <div class="text-xs text-slate-400">总耗时</div>
                <div class="text-base font-bold ${currentTrace.duration > 1000 ? 'text-red-600' : 'text-slate-900'}">${currentTrace.duration} ms</div>
              </div>
            </div>

            <!-- Waterfall Spans -->
            <div class="space-y-3">
              ${currentTrace.spans.map((sp, idx) => {
                const leftPct = Math.min(92, Math.round((sp.start / maxDur) * 100));
                const widthPct = Math.max(3, Math.round((sp.dur / maxDur) * 100));
                const barColor = sp.status === 'ERROR' ? 'bg-red-500' : sp.status === 'WARNING' ? 'bg-amber-500' : (spanColors[sp.type] || 'bg-blue-500');
                return `
                  <div class="p-2.5 rounded-lg bg-slate-50/70 border border-slate-100 hover:border-slate-300 transition">
                    <div class="flex flex-wrap items-center justify-between gap-2 text-xs mb-1.5">
                      <div class="flex items-center gap-2 min-w-0" style="padding-left: ${idx === 0 ? 0 : 14}px">
                        <span class="px-1.5 py-0.2 rounded text-[10px] font-mono font-bold bg-slate-200 text-slate-700">${sp.type}</span>
                        <span class="font-bold text-slate-800">${sp.service}</span>
                        <span class="font-mono text-slate-500 truncate">${sp.op}</span>
                      </div>
                      <span class="font-mono font-semibold ${sp.status === 'ERROR' ? 'text-red-600' : 'text-slate-700'}">${sp.dur} ms</span>
                    </div>
                    <!-- Waterfall Timeline Bar -->
                    <div class="w-full h-3 bg-slate-200/70 rounded relative overflow-hidden">
                      <div class="h-full ${barColor} rounded" style="margin-left: ${leftPct}%; width: ${widthPct}%"></div>
                    </div>
                    <div class="mt-1.5 font-mono text-[11px] ${sp.status === 'ERROR' ? 'text-red-600 font-medium' : 'text-slate-400'}">
                      Tags: ${sp.tags}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      `;
    }

    /* ---------------- 5.9 告警中心 (ALERT CENTER) ---------------- */
    function renderAlertsPage() {
      const alerts = MockDB.alerts.filter(a => {
        if (AppState.presetFilter?.status && a.status !== AppState.presetFilter.status) return false;
        if (AppState.searchQuery && !a.title.toLowerCase().includes(AppState.searchQuery) && !a.app.toLowerCase().includes(AppState.searchQuery)) return false;
        return true;
      });

      return `
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 class="text-lg font-bold text-slate-900">统一告警中心</h1>
            <p class="text-xs text-slate-500 mt-0.5">支持同一应用、同一监控对象、同一规则产生的连续异常自动聚合收敛，避免告警风暴</p>
          </div>
          <div class="flex items-center gap-2 text-xs">
            <button onclick="navigateTo('alerts', null)" class="px-3 py-1.5 rounded-lg border ${!AppState.presetFilter ? 'bg-blue-50 border-blue-200 text-blue-700 font-semibold' : 'bg-white border-slate-200 text-slate-600'}">全部 (${MockDB.alerts.length})</button>
            <button onclick="navigateTo('alerts', { status: '待处理', label: '待处理告警' })" class="px-3 py-1.5 rounded-lg border ${AppState.presetFilter?.status === '待处理' ? 'bg-red-50 border-red-200 text-red-700 font-semibold' : 'bg-white border-slate-200 text-slate-600'}">待处理</button>
            <button onclick="navigateTo('alerts', { status: '处理中', label: '处理中告警' })" class="px-3 py-1.5 rounded-lg border ${AppState.presetFilter?.status === '处理中' ? 'bg-amber-50 border-amber-200 text-amber-700 font-semibold' : 'bg-white border-slate-200 text-slate-600'}">处理中</button>
          </div>
        </div>

        <div class="enterprise-card overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-slate-50 border-b border-[#E4E7ED] text-[11px] font-semibold text-slate-500 uppercase">
                  <th class="py-3 px-4">告警编号 / 标题</th>
                  <th class="py-3 px-4">级别</th>
                  <th class="py-3 px-4">所属应用 / 对象</th>
                  <th class="py-3 px-4">首次触发 / 持续</th>
                  <th class="py-3 px-4">聚合次数</th>
                  <th class="py-3 px-4">状态 / 处理人</th>
                  <th class="py-3 px-4 text-right">协同处置</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-xs">
                ${alerts.map(al => `
                  <tr class="hover:bg-slate-50/80 transition">
                    <td class="py-3.5 px-4 max-w-xs">
                      <div class="font-mono text-[11px] text-slate-400">${al.id}</div>
                      <div class="font-bold text-slate-900 mt-0.5">${al.title}</div>
                      ${al.notes.length ? `<div class="text-[11px] text-blue-600 mt-1 truncate">备注: ${al.notes[al.notes.length-1]}</div>` : ''}
                    </td>
                    <td class="py-3.5 px-4">${renderStatusBadge(al.severity)}</td>
                    <td class="py-3.5 px-4">
                      <div class="font-semibold text-slate-800">${al.app}</div>
                      <div class="font-mono text-[11px] text-slate-400">${al.target}</div>
                    </td>
                    <td class="py-3.5 px-4 font-mono text-[11px]">
                      <div class="text-slate-700">${al.triggerTime}</div>
                      <div class="text-slate-400">持续 ${al.duration}</div>
                    </td>
                    <td class="py-3.5 px-4">
                      <span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-mono font-bold">${al.count} 次</span>
                    </td>
                    <td class="py-3.5 px-4">
                      <span class="font-semibold ${al.status === '已恢复' ? 'text-emerald-600' : al.status === '处理中' ? 'text-blue-600' : 'text-red-600'}">${al.status}</span>
                      <div class="text-[11px] text-slate-400 mt-0.5">处理人: ${al.assignee}</div>
                    </td>
                    <td class="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                      ${al.status === '待处理' ? `<button onclick="acknowledgeAlert('${al.id}')" class="px-2.5 py-1 rounded bg-blue-600 text-white hover:bg-blue-700 font-medium">认领</button>` : ''}
                      <button onclick="openAlertActionModal('${al.id}')" class="px-2.5 py-1 rounded border border-slate-200 hover:bg-slate-100 text-slate-700 font-medium">分派/备注</button>
                      ${al.status !== '已恢复' && al.status !== '已关闭' ? `<button onclick="closeAlertItem('${al.id}')" class="px-2.5 py-1 rounded border border-slate-200 hover:bg-emerald-50 hover:text-emerald-700 text-slate-600">关闭</button>` : ''}
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    function acknowledgeAlert(id) {
      const al = MockDB.alerts.find(a => a.id === id);
      if (al) {
        al.status = '处理中';
        al.assignee = '陈默';
        al.notes.push(`${new Date().toTimeString().slice(0,5)} 陈默: 已认领告警并开始定位排查。`);
        renderCurrentPage();
        showToast(`告警 ${id} 已认领，状态更新为“处理中”`, 'success');
      }
    }

    function closeAlertItem(id) {
      const al = MockDB.alerts.find(a => a.id === id);
      if (al) {
        al.status = '已关闭';
        renderCurrentPage();
        showToast(`告警 ${id} 已关闭归档`, 'info');
      }
    }

    /* ---------------- 5.10 事件中心 (EVENT CENTER) ---------------- */
    function renderEventsPage() {
      return `
        <div>
          <h1 class="text-lg font-bold text-slate-900">运行事件时间线中心</h1>
          <p class="text-xs text-slate-500 mt-0.5">聚合展示系统熔断、数据质量阻断、配置变更与自动自愈事件</p>
        </div>
        <div class="enterprise-card p-6">
          <div class="relative border-l-2 border-slate-200 ml-3 space-y-6">
            ${MockDB.events.map(ev => `
              <div class="relative pl-6">
                <span class="absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2 border-white ${ev.level === 'CRITICAL' ? 'bg-red-500' : ev.level === 'WARNING' ? 'bg-amber-500' : 'bg-emerald-500'}"></span>
                <div class="flex flex-wrap items-center gap-2 mb-1">
                  <span class="font-mono text-xs font-bold text-slate-500">${ev.time}</span>
                  ${renderStatusBadge(ev.level, ev.type)}
                  <span class="text-xs font-bold text-slate-900">${ev.app}</span>
                </div>
                <p class="text-xs text-slate-600 leading-relaxed">${ev.desc}</p>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }

    /*************************************************************************
     * 6. VIEW RENDERERS - CONFIGURATION CENTER (ALL 11 PAGES)
     *************************************************************************/
    function renderCfgAppsPage() {
      return `
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 class="text-lg font-bold text-slate-900">应用管理</h1>
            <p class="text-xs text-slate-500 mt-0.5">统一管理接入监控平台的业务应用元数据、环境标识与负责人信息</p>
          </div>
          <button onclick="openAddAppModal()" class="px-3.5 py-2 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5">
            <i data-lucide="plus" class="w-4 h-4"></i> 新增监控应用
          </button>
        </div>

        <div class="enterprise-card overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-slate-50 border-b border-[#E4E7ED] text-[11px] font-semibold text-slate-500 uppercase">
                  <th class="py-3 px-4">应用名称 / 编码</th>
                  <th class="py-3 px-4">技术栈类型</th>
                  <th class="py-3 px-4">所属分组</th>
                  <th class="py-3 px-4">默认环境</th>
                  <th class="py-3 px-4">服务地址</th>
                  <th class="py-3 px-4">负责人</th>
                  <th class="py-3 px-4 text-right">管理操作</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-xs">
                ${MockDB.apps.map(app => `
                  <tr class="hover:bg-slate-50">
                    <td class="py-3.5 px-4">
                      <div class="font-bold text-slate-900">${app.name}</div>
                      <div class="font-mono text-[11px] text-slate-400">${app.code}</div>
                    </td>
                    <td class="py-3.5 px-4 text-slate-700">${app.type}</td>
                    <td class="py-3.5 px-4 text-slate-600">${app.group}</td>
                    <td class="py-3.5 px-4"><span class="px-2 py-0.5 rounded bg-slate-100 font-mono text-[11px]">${app.env}</span></td>
                    <td class="py-3.5 px-4 font-mono text-slate-500">${app.address}</td>
                    <td class="py-3.5 px-4 font-medium text-slate-800">${app.owner}</td>
                    <td class="py-3.5 px-4 text-right space-x-2">
                      <button onclick="openAppDetailDrawer('${app.id}')" class="text-blue-600 hover:underline font-medium">查看监控</button>
                      <button onclick="confirmDeleteApp('${app.id}', '${app.name}')" class="text-red-600 hover:underline font-medium">删除</button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    function renderCfgIntegrationsPage() {
      return `
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 class="text-lg font-bold text-slate-900">统一监控接入适配器中心</h1>
            <p class="text-xs text-slate-500 mt-0.5">支持 Prometheus、Zabbix、SkyWalking、OpenTelemetry 及自定义探针接入；注：Grafana 定位为可视化外链组件</p>
          </div>
          <button onclick="openAddIntegrationModal()" class="px-3.5 py-2 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5">
            <i data-lucide="plug-zap" class="w-4 h-4"></i> 新增监控接入
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          ${MockDB.integrations.map(intg => `
            <div class="enterprise-card p-5 flex flex-col justify-between">
              <div>
                <div class="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <span class="px-2 py-0.5 rounded text-[11px] font-bold ${intg.isVisualizationOnly ? 'bg-purple-50 text-purple-700 border border-purple-200' : 'bg-blue-50 text-blue-700 border border-blue-200'}">${intg.type}</span>
                    <h3 class="font-bold text-slate-900 text-sm mt-1.5">${intg.name}</h3>
                  </div>
                  ${renderStatusBadge(intg.status, intg.isVisualizationOnly ? '可视化就绪' : '已连接')}
                </div>

                ${intg.isVisualizationOnly ? `
                  <div class="my-2 px-2.5 py-1.5 rounded bg-purple-50/70 border border-purple-100 text-[11px] text-purple-800">
                    职责说明：Grafana 仅作为外部可视化大屏嵌入展示，不作为底层监控指标采集源。
                  </div>
                ` : ''}

                <div class="space-y-1.5 text-xs text-slate-600 mt-3 bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <div class="flex justify-between"><span class="text-slate-400">定位角色:</span><span class="font-medium text-slate-800">${intg.role}</span></div>
                  <div class="flex justify-between"><span class="text-slate-400">接入地址:</span><span class="font-mono text-[11px] truncate max-w-[170px]" title="${intg.url}">${intg.url}</span></div>
                  <div class="flex justify-between"><span class="text-slate-400">凭证脱敏:</span><span class="font-mono text-[11px]">${intg.token}</span></div>
                  <div class="flex justify-between"><span class="text-slate-400">同步周期:</span><span>${intg.cycle} (${intg.lastSync})</span></div>
                </div>
              </div>

              <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <button id="test-btn-${intg.id}" onclick="testIntegrationConn('${intg.id}', '${intg.name}')" class="px-3 py-1.5 rounded-lg border border-slate-200 hover:border-blue-400 hover:text-blue-600 text-xs font-medium text-slate-700 flex items-center gap-1.5 transition">
                  <i data-lucide="activity" class="w-3.5 h-3.5"></i> 连接测试
                </button>
                <button onclick="showToast('已触发 ${intg.name} 立即增量同步', 'success')" class="text-xs font-medium text-blue-600 hover:underline">立即同步</button>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    function testIntegrationConn(id, name) {
      const btn = document.getElementById(`test-btn-${id}`);
      if (btn) {
        btn.innerHTML = `<i data-lucide="loader-2" class="w-3.5 h-3.5 animate-spin"></i> 测试中...`;
        lucide.createIcons();
      }
      setTimeout(() => {
        if (btn) {
          btn.innerHTML = `<i data-lucide="check-circle-2" class="w-3.5 h-3.5 text-emerald-600"></i> 连通正常 (18ms)`;
          lucide.createIcons();
        }
        showToast(`[${name}] 适配器握手测试成功，延迟 18ms`, 'success');
      }, 650);
    }

    function renderCfgDataSourcesPage() {
      return `
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 class="text-lg font-bold text-slate-900">数据源管理 (敏感凭证安全脱敏)</h1>
            <p class="text-xs text-slate-500 mt-0.5">所有数据库密码、API Token 均采用加密存储与脱敏掩码展示，防止明文泄露</p>
          </div>
          <button onclick="showToast('已打开数据源安全录入向导', 'info')" class="px-3.5 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold">+ 新增数据源</button>
        </div>

        <div class="enterprise-card overflow-hidden">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-slate-50 border-b border-[#E4E7ED] text-[11px] font-semibold text-slate-500 uppercase">
                <th class="py-3 px-4">数据源名称</th>
                <th class="py-3 px-4">类别 / 驱动</th>
                <th class="py-3 px-4">连接地址</th>
                <th class="py-3 px-4">认证账号</th>
                <th class="py-3 px-4">密钥 / 密码 (脱敏)</th>
                <th class="py-3 px-4">状态</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-xs">
              ${MockDB.dataSources.map(ds => {
                const revealed = AppState.revealedSecrets[ds.id];
                return `
                  <tr class="hover:bg-slate-50">
                    <td class="py-3.5 px-4 font-bold text-slate-900">${ds.name}</td>
                    <td class="py-3.5 px-4 text-slate-600">${ds.category} · <span class="font-mono text-slate-800">${ds.subType}</span></td>
                    <td class="py-3.5 px-4 font-mono text-slate-600">${ds.host}</td>
                    <td class="py-3.5 px-4 font-mono text-slate-700">${ds.user}</td>
                    <td class="py-3.5 px-4 font-mono">
                      <span class="px-2 py-0.5 rounded bg-slate-100 text-slate-700">${revealed ? ds.secret : '••••••••••••••••'}</span>
                      <button onclick="AppState.revealedSecrets['${ds.id}']=!AppState.revealedSecrets['${ds.id}']; renderCurrentPage()" class="ml-2 text-blue-600 hover:underline text-[11px]">
                        ${revealed ? '隐藏' : '临时查看'}
                      </button>
                    </td>
                    <td class="py-3.5 px-4">${renderStatusBadge(ds.status)}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    function renderCfgTargetsPage() {
      return `
        <div>
          <h1 class="text-lg font-bold text-slate-900">监控对象管理 (148 个纳管实例)</h1>
          <p class="text-xs text-slate-500 mt-0.5">统一纳管服务器节点、数据库实例、中间件集群、HTTP探针与自定义心跳对象</p>
        </div>
        <div class="enterprise-card p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div class="text-slate-500">服务器 & 容器节点</div>
            <div class="text-2xl font-bold font-mono text-slate-900 mt-1">42</div>
            <div class="text-emerald-600 mt-1">在线率 100%</div>
          </div>
          <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div class="text-slate-500">数据库实例 (含国产库)</div>
            <div class="text-2xl font-bold font-mono text-slate-900 mt-1">18</div>
            <div class="text-amber-600 mt-1">1 个连接数偏高</div>
          </div>
          <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div class="text-slate-500">中间件集群组件</div>
            <div class="text-2xl font-bold font-mono text-slate-900 mt-1">24</div>
            <div class="text-amber-600 mt-1">1 个 Kafka Lag 告警</div>
          </div>
          <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div class="text-slate-500">HTTP 拨测与数据质量探针</div>
            <div class="text-2xl font-bold font-mono text-slate-900 mt-1">64</div>
            <div class="text-blue-600 mt-1">64/64 调度运行中</div>
          </div>
        </div>
      `;
    }

    function renderCfgApisPage() {
      return `
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-lg font-bold text-slate-900">接口探测与断言配置</h1>
            <p class="text-xs text-slate-500 mt-0.5">配置定时 HTTP/HTTPS 拨测任务的请求头、认证凭据、预期状态码与 JSONPath 业务断言</p>
          </div>
          <button onclick="openApiProbeModal()" class="px-3.5 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold">+ 新增接口探测配置</button>
        </div>
        <div class="enterprise-card p-5 space-y-3">
          ${MockDB.apis.map(api => `
            <div class="p-4 rounded-lg border border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div class="font-bold text-slate-900 text-sm">${api.name} <span class="font-mono text-xs font-normal text-blue-600 ml-2">${api.method} ${api.url}</span></div>
                <div class="text-xs text-slate-500 mt-1">断言条件: HTTP == 200 且 $.code == "0000" · 响应时间阈值: 500ms</div>
              </div>
              <button onclick="openApiProbeModal('${api.id}')" class="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium">调试断言配置</button>
            </div>
          `).join('')}
        </div>
      `;
    }

    function renderCfgTasksPage() {
      return `
        <div>
          <h1 class="text-lg font-bold text-slate-900">监控调度任务管理</h1>
          <p class="text-xs text-slate-500 mt-0.5">管理定时拨测、数据库探针与数据质量巡检任务的调度周期、超时与重试策略</p>
        </div>
        <div class="enterprise-card overflow-hidden">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-slate-50 border-b border-[#E4E7ED] text-[11px] font-semibold text-slate-500 uppercase">
                <th class="py-3 px-4">任务名称 / 类型</th>
                <th class="py-3 px-4">监控对象</th>
                <th class="py-3 px-4">周期 / 超时 / 重试</th>
                <th class="py-3 px-4">优先级</th>
                <th class="py-3 px-4">最近执行结果</th>
                <th class="py-3 px-4 text-right">调度控制</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-xs">
              ${MockDB.tasks.map(t => `
                <tr class="hover:bg-slate-50">
                  <td class="py-3.5 px-4">
                    <div class="font-bold text-slate-900">${t.name}</div>
                    <div class="text-[11px] text-slate-400">${t.type} · ${t.id}</div>
                  </td>
                  <td class="py-3.5 px-4 font-mono text-slate-700">${t.target}</td>
                  <td class="py-3.5 px-4 font-mono text-slate-600">${t.cycle} / ${t.timeout} / ${t.retry}次</td>
                  <td class="py-3.5 px-4"><span class="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-semibold">${t.priority}</span></td>
                  <td class="py-3.5 px-4">
                    <div class="font-medium ${t.lastResult.includes('异常') || t.lastResult.includes('超时') ? 'text-red-600' : 'text-emerald-600'}">${t.lastResult}</div>
                    <div class="text-[11px] font-mono text-slate-400">${t.lastRun}</div>
                  </td>
                  <td class="py-3.5 px-4 text-right space-x-2">
                    <button onclick="showToast('任务 [${t.name}] 已立即触发单次执行', 'success')" class="text-blue-600 hover:underline font-medium">立即执行</button>
                    <button onclick="t.enabled=!t.enabled; renderCurrentPage()" class="text-slate-600 hover:underline">${t.enabled ? '暂停' : '恢复'}</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    function renderCfgRulesPage() {
      return `
        <div>
          <h1 class="text-lg font-bold text-slate-900">统一监控与告警规则引擎</h1>
          <p class="text-xs text-slate-500 mt-0.5">支持指标阈值、接口可用性、响应延迟、数据质量、心跳超时与自定义表达式规则，内置版本追踪</p>
        </div>
        <div class="enterprise-card overflow-hidden">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-slate-50 border-b border-[#E4E7ED] text-[11px] font-semibold text-slate-500 uppercase">
                <th class="py-3 px-4">规则名称</th>
                <th class="py-3 px-4">规则分类</th>
                <th class="py-3 px-4">触发条件表达式</th>
                <th class="py-3 px-4">持续窗口</th>
                <th class="py-3 px-4">告警级别</th>
                <th class="py-3 px-4">版本</th>
                <th class="py-3 px-4 text-right">操作</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-xs">
              ${MockDB.rules.map(r => `
                <tr class="hover:bg-slate-50">
                  <td class="py-3.5 px-4 font-bold text-slate-900">${r.name}</td>
                  <td class="py-3.5 px-4 text-slate-600">${r.type}</td>
                  <td class="py-3.5 px-4 font-mono text-blue-700 bg-blue-50/40 rounded">${r.metric}</td>
                  <td class="py-3.5 px-4 text-slate-600">${r.duration}</td>
                  <td class="py-3.5 px-4">${renderStatusBadge(r.severity)}</td>
                  <td class="py-3.5 px-4 font-mono text-slate-500">${r.version}</td>
                  <td class="py-3.5 px-4 text-right space-x-2">
                    <button onclick="showToast('规则 [${r.name}] 历史采样回测通过', 'success')" class="text-blue-600 hover:underline">规则试算</button>
                    <button onclick="showToast('版本记录: ${r.version} (当前生效) / v1.0', 'info')" class="text-slate-500 hover:underline">版本</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    function renderCfgPoliciesPage() {
      return `
        <div>
          <h1 class="text-lg font-bold text-slate-900">告警路由与通知升级策略</h1>
          <p class="text-xs text-slate-500 mt-0.5">按业务域、运行环境、告警级别精细化配置多渠道通知、重复抑制间隔、超时升级链与免打扰窗口</p>
        </div>
        <div class="space-y-4">
          ${MockDB.policies.map(p => `
            <div class="enterprise-card p-5">
              <div class="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
                <div>
                  <h3 class="font-bold text-slate-900 text-sm">${p.name}</h3>
                  <div class="text-xs text-slate-500 mt-0.5">生效范围: ${p.scope} · 匹配级别: <strong>${p.severity}</strong></div>
                </div>
                <div class="flex gap-1.5">
                  ${p.channels.map(ch => `<span class="px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 border border-blue-100 text-xs font-medium">${ch}</span>`).join('')}
                </div>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div class="p-3 rounded-lg bg-slate-50"><span class="text-slate-400 block">重复告警抑制间隔</span><strong class="text-slate-800 mt-0.5 block">${p.repeatInterval}</strong></div>
                <div class="p-3 rounded-lg bg-slate-50"><span class="text-slate-400 block">未认领自动升级策略</span><strong class="text-amber-700 mt-0.5 block">${p.escalation}</strong></div>
                <div class="p-3 rounded-lg bg-slate-50"><span class="text-slate-400 block">免打扰静默窗口</span><strong class="text-slate-800 mt-0.5 block">${p.quietHours}</strong></div>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    function renderCfgChannelsPage() {
      const channels = [
        { name: 'SRE 核心值班企业微信群机器人', type: '企业微信 Webhook', target: 'https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=****81a', status: 'NORMAL' },
        { name: '交易域钉钉应急响应群', type: '钉钉 DingTalk', target: 'https://oapi.dingtalk.com/robot/send?access_token=****90f', status: 'NORMAL' },
        { name: '企业 SMTP 告警邮件网关', type: 'SMTP Email', target: 'smtp.internal.corp:465 (alerts@opswatch.io)', status: 'NORMAL' },
        { name: '阿里云语音电话与短信网关', type: '语音/SMS', target: 'OnCall 轮值表自动呼叫', status: 'NORMAL' }
      ];
      return `
        <div>
          <h1 class="text-lg font-bold text-slate-900">通知渠道管理</h1>
          <p class="text-xs text-slate-500 mt-0.5">配置并测试企业微信、钉钉、邮件、短信及自定义 Webhook 通知通道</p>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${channels.map(c => `
            <div class="enterprise-card p-5 flex items-center justify-between gap-4">
              <div>
                <div class="text-xs font-semibold text-blue-600">${c.type}</div>
                <div class="font-bold text-slate-900 text-sm mt-0.5">${c.name}</div>
                <div class="font-mono text-[11px] text-slate-400 mt-1">${c.target}</div>
              </div>
              <button onclick="showToast('已向 [${c.name}] 发送测试告警卡片', 'success')" class="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium shrink-0">发送测试</button>
            </div>
          `).join('')}
        </div>
      `;
    }

    function renderCfgUsersPage() {
      const users = [
        { name: '陈默', role: '超级管理员 (Super Admin)', dept: '平台架构与SRE部', scope: '全部业务域 & 配置中心', status: 'NORMAL' },
        { name: '李娜', role: '资深支付SRE', dept: '资金清算技术部', scope: '资金清算域 (只读配置/可处置告警)', status: 'NORMAL' },
        { name: '张伟', role: '交易应用负责人', dept: '电商交易研发部', scope: '交易核心域', status: 'NORMAL' },
        { name: '周杰', role: '数据质量工程师', dept: '大数据平台部', scope: '大数据平台 & 数据质量规则管理', status: 'NORMAL' }
      ];
      return `
        <div>
          <h1 class="text-lg font-bold text-slate-900">用户与 RBAC 权限管理</h1>
          <p class="text-xs text-slate-500 mt-0.5">基于应用分组与环境隔离的细粒度角色访问控制</p>
        </div>
        <div class="enterprise-card overflow-hidden">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="bg-slate-50 border-b border-[#E4E7ED] text-[11px] font-semibold text-slate-500 uppercase">
                <th class="py-3 px-4">成员姓名</th>
                <th class="py-3 px-4">系统角色</th>
                <th class="py-3 px-4">所属部门</th>
                <th class="py-3 px-4">数据与操作权限范围</th>
                <th class="py-3 px-4">账号状态</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${users.map(u => `
                <tr>
                  <td class="py-3.5 px-4 font-bold text-slate-900">${u.name}</td>
                  <td class="py-3.5 px-4"><span class="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-medium">${u.role}</span></td>
                  <td class="py-3.5 px-4 text-slate-600">${u.dept}</td>
                  <td class="py-3.5 px-4 text-slate-700">${u.scope}</td>
                  <td class="py-3.5 px-4">${renderStatusBadge(u.status, '启用')}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    function renderCfgLogsPage() {
      const logs = [
        { time: '2026-12-09 11:35:12', user: '李娜', ip: '10.24.9.102', module: '告警中心', action: '认领告警 ALT-9084 并添加处置备注' },
        { time: '2026-12-09 11:05:00', user: '张伟', ip: '10.24.9.88', module: '监控规则', action: '修改规则 [核心接口 P99 响应时间阈值] 版本 v1.4 -> v1.5' },
        { time: '2026-12-09 10:18:40', user: '陈默', ip: '10.24.9.15', module: '监控接入', action: '测试 OpenTelemetry Collector gRPC 连通性 (成功)' },
        { time: '2026-12-09 09:42:11', user: '周杰', ip: '10.24.9.204', module: '数据质量', action: '启用规则 [DQ-001 清结算小时接口数据量非空检测]' }
      ];
      return `
        <div>
          <h1 class="text-lg font-bold text-slate-900">平台操作审计日志</h1>
          <p class="text-xs text-slate-500 mt-0.5">完整记录所有配置变更、敏感凭证查看与告警处置动作，满足安全合规审计要求</p>
        </div>
        <div class="enterprise-card overflow-hidden">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="bg-slate-50 border-b border-[#E4E7ED] text-[11px] font-semibold text-slate-500 uppercase">
                <th class="py-3 px-4">操作时间</th>
                <th class="py-3 px-4">操作人</th>
                <th class="py-3 px-4">来源 IP</th>
                <th class="py-3 px-4">功能模块</th>
                <th class="py-3 px-4">操作详情</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${logs.map(l => `
                <tr>
                  <td class="py-3.5 px-4 font-mono text-slate-500">${l.time}</td>
                  <td class="py-3.5 px-4 font-bold text-slate-800">${l.user}</td>
                  <td class="py-3.5 px-4 font-mono text-slate-500">${l.ip}</td>
                  <td class="py-3.5 px-4"><span class="px-2 py-0.5 rounded bg-slate-100 text-slate-700">${l.module}</span></td>
                  <td class="py-3.5 px-4 text-slate-700">${l.action}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    /*************************************************************************
     * 7. SLIDE-OVER DRAWERS (APP DETAIL WITH 8 TABS, DQ PAYLOAD, ANOMALY)
     *************************************************************************/
    function openDrawer(subtitle, title, bodyHtml) {
      document.getElementById('drawer-subtitle').textContent = subtitle;
      document.getElementById('drawer-title').textContent = title;
      document.getElementById('drawer-body').innerHTML = bodyHtml;
      document.getElementById('drawer-backdrop').classList.remove('hidden');
      document.getElementById('detail-drawer').classList.remove('hidden');
      lucide.createIcons();
    }

    function closeDrawer() {
      document.getElementById('drawer-backdrop').classList.add('hidden');
      document.getElementById('detail-drawer').classList.add('hidden');
    }

    // Application Detail Drawer with 8 Tabs
    function openAppDetailDrawer(appId, activeTab = 'jvm') {
      const app = MockDB.apps.find(a => a.id === appId) || MockDB.apps[0];
      const tabs = [
        { id: 'base', label: '1.基本信息' },
        { id: 'runtime', label: '2.运行状态' },
        { id: 'jvm', label: '3.JVM监控' },
        { id: 'threads', label: '4.线程池监控' },
        { id: 'apis', label: '5.接口调用' },
        { id: 'logs', label: '6.异常日志' },
        { id: 'deps', label: '7.依赖资源' },
        { id: 'history', label: '8.历史趋势' }
      ];

      let tabContent = '';
      if (activeTab === 'base') {
        tabContent = `
          <div class="grid grid-cols-2 gap-3 text-xs">
            <div class="p-3 bg-slate-50 rounded-lg"><span class="text-slate-400 block">应用编码</span><strong class="font-mono text-slate-800">${app.code}</strong></div>
            <div class="p-3 bg-slate-50 rounded-lg"><span class="text-slate-400 block">所属业务域</span><strong class="text-slate-800">${app.group}</strong></div>
            <div class="p-3 bg-slate-50 rounded-lg"><span class="text-slate-400 block">实例地址</span><strong class="font-mono text-slate-800">${app.address}</strong></div>
            <div class="p-3 bg-slate-50 rounded-lg"><span class="text-slate-400 block">应用负责人</span><strong class="text-slate-800">${app.owner}</strong></div>
            <div class="col-span-2 p-3 bg-slate-50 rounded-lg"><span class="text-slate-400 block">应用描述</span><p class="text-slate-700 mt-1">${app.desc}</p></div>
          </div>
        `;
      } else if (activeTab === 'jvm') {
        tabContent = `
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <div class="p-3.5 rounded-xl border border-slate-200 bg-white">
              <div class="text-slate-400">Heap 堆内存使用</div>
              <div class="text-base font-bold font-mono text-slate-900 mt-1">${app.jvm.heapUsed} / ${app.jvm.heapMax} GB</div>
              <div class="text-[11px] text-blue-600 mt-0.5">占比 ${Math.round(app.jvm.heapUsed/app.jvm.heapMax*100)}%</div>
            </div>
            <div class="p-3.5 rounded-xl border border-slate-200 bg-white">
              <div class="text-slate-400">Old Gen 老年代使用率</div>
              <div class="text-base font-bold font-mono mt-1 ${app.jvm.oldGen > 85 ? 'text-red-600' : 'text-slate-900'}">${app.jvm.oldGen}%</div>
              <div class="text-[11px] text-slate-400 mt-0.5">阈值告警线: 85%</div>
            </div>
            <div class="p-3.5 rounded-xl border border-slate-200 bg-white">
              <div class="text-slate-400">Metaspace 元空间使用率</div>
              <div class="text-base font-bold font-mono text-slate-900 mt-1">${app.jvm.metaspace}%</div>
              <div class="text-[11px] text-slate-400 mt-0.5">已加载类: ${app.jvm.classes.toLocaleString()}</div>
            </div>
            <div class="p-3.5 rounded-xl border border-slate-200 bg-white">
              <div class="text-slate-400">GC 累计次数 / 耗时</div>
              <div class="text-base font-bold font-mono text-slate-900 mt-1">${app.jvm.gcCount} 次 / ${app.jvm.gcTime}</div>
              <div class="text-[11px] text-slate-400 mt-0.5">G1GC Collector</div>
            </div>
            <div class="p-3.5 rounded-xl border border-slate-200 bg-white">
              <div class="text-slate-400">活跃线程 / 总线程数</div>
              <div class="text-base font-bold font-mono text-slate-900 mt-1">${app.jvm.activeThreads} / ${app.jvm.threads}</div>
              <div class="text-[11px] text-emerald-600 mt-0.5">线程池运行受控</div>
            </div>
            <div class="p-3.5 rounded-xl border border-slate-200 bg-white">
              <div class="text-slate-400">JVM 死锁检测</div>
              <div class="text-base font-bold font-mono text-emerald-600 mt-1">${app.jvm.deadlocks} 个死锁</div>
              <div class="text-[11px] text-slate-400 mt-0.5">每 10s 自动检测</div>
            </div>
          </div>
        `;
      } else if (activeTab === 'threads') {
        tabContent = `
          <div class="space-y-3 text-xs">
            ${app.threadPool.map(tp => `
              <div class="p-4 rounded-xl border border-slate-200 bg-slate-50/60">
                <div class="font-mono font-bold text-slate-900 mb-2">${tp.name}</div>
                <div class="grid grid-cols-4 gap-2 text-center">
                  <div class="bg-white p-2 rounded border border-slate-100"><span class="text-slate-400 block">核心/最大</span><strong class="font-mono">${tp.core}/${tp.max}</strong></div>
                  <div class="bg-white p-2 rounded border border-slate-100"><span class="text-slate-400 block">活跃线程</span><strong class="font-mono text-blue-600">${tp.active}</strong></div>
                  <div class="bg-white p-2 rounded border border-slate-100"><span class="text-slate-400 block">队列积压</span><strong class="font-mono ${tp.queue > 50 ? 'text-amber-600' : ''}">${tp.queue}/${tp.queueCap}</strong></div>
                  <div class="bg-white p-2 rounded border border-slate-100"><span class="text-slate-400 block">拒绝次数</span><strong class="font-mono ${tp.rejected > 0 ? 'text-red-600' : 'text-emerald-600'}">${tp.rejected}</strong></div>
                </div>
              </div>
            `).join('')}
          </div>
        `;
      } else {
        tabContent = `
          <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2">
            <div class="font-bold text-slate-800">实时运行摘要 (${tabs.find(t=>t.id===activeTab)?.label})</div>
            <p class="text-slate-600">当前应用 [${app.name}] CPU 使用率 ${app.cpu}%，内存使用率 ${app.mem}%，接口成功率 ${app.apiSuccess}%，最近心跳 ${app.heartbeat}。</p>
            <div class="pt-2 flex gap-2">
              <button onclick="closeDrawer(); navigateTo('tracing')" class="px-3 py-1.5 rounded bg-blue-600 text-white font-medium">查看关联链路 Trace</button>
              <button onclick="closeDrawer(); navigateTo('alerts')" class="px-3 py-1.5 rounded border border-slate-300 bg-white text-slate-700 font-medium">查看未处理告警 (${app.alerts})</button>
            </div>
          </div>
        `;
      }

      const body = `
        <div class="flex items-center justify-between bg-slate-50 p-3.5 rounded-xl border border-slate-200">
          <div class="flex items-center gap-2.5">
            ${renderStatusBadge(app.status)}
            <span class="font-mono text-xs text-slate-600">${app.code} · ${app.env}</span>
          </div>
          <span class="text-xs text-slate-500">最近心跳: <strong class="text-emerald-600">${app.heartbeat}</strong></span>
        </div>

        <!-- 8 Tabs Bar -->
        <div class="flex flex-wrap gap-1.5 border-b border-slate-200 pb-2.5">
          ${tabs.map(t => `
            <button onclick="openAppDetailDrawer('${app.id}', '${t.id}')" class="px-2.5 py-1.5 rounded-lg text-xs font-medium transition ${activeTab === t.id ? 'bg-[#2563EB] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}">
              ${t.label}
            </button>
          `).join('')}
        </div>

        <div>${tabContent}</div>
      `;

      openDrawer(`应用深度诊断 · ${app.group}`, `${app.name} (${app.id})`, body);
    }

    // Anomaly Detail Drawer
    function openAnomalyDetailDrawer(anmId) {
      const anm = MockDB.anomalies.find(a => a.id === anmId) || MockDB.anomalies[0];
      const body = `
        <div class="p-4 rounded-xl border ${anm.severity === 'CRITICAL' ? 'bg-red-50/50 border-red-200' : 'bg-amber-50/50 border-amber-200'} space-y-2">
          <div class="flex items-center justify-between">
            ${renderStatusBadge(anm.severity, anm.type)}
            <span class="font-mono text-xs text-slate-500">发生时间: ${anm.time}</span>
          </div>
          <div class="text-sm font-bold text-slate-900">${anm.summary}</div>
          <p class="text-xs text-slate-600 leading-relaxed">${anm.detail}</p>
        </div>

        <div class="grid grid-cols-2 gap-3 text-xs">
          <div class="p-3 bg-slate-50 rounded-lg"><span class="text-slate-400 block">所属应用</span><strong class="text-slate-800">${anm.appName}</strong></div>
          <div class="p-3 bg-slate-50 rounded-lg"><span class="text-slate-400 block">关联 TraceId</span><strong class="font-mono text-blue-600">${anm.traceId}</strong></div>
          <div class="col-span-2 p-3 bg-slate-50 rounded-lg"><span class="text-slate-400 block">异常监控对象</span><strong class="font-mono text-slate-800">${anm.target}</strong></div>
        </div>

        <div class="flex items-center gap-2.5 pt-2">
          <button onclick="closeDrawer(); AppState.selectedTraceId='${anm.traceId}'; navigateTo('tracing')" class="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold">
            跳转到链路瀑布图定位根因 &rarr;
          </button>
          <button onclick="closeDrawer(); navigateTo('alerts')" class="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50">
            前往告警中心协同处置
          </button>
        </div>
      `;
      openDrawer(`实时异常事件详情 · ${anm.id}`, anm.type, body);
    }

    // Server Detail Drawer
    function openServerDetailDrawer(srvId) {
      const s = MockDB.servers.find(x => x.id === srvId) || MockDB.servers[0];
      const body = `
        <div class="grid grid-cols-2 gap-3 text-xs">
          <div class="p-3 bg-slate-50 rounded-lg"><span class="text-slate-400 block">主机 IP</span><strong class="font-mono text-slate-900">${s.ip}</strong></div>
          <div class="p-3 bg-slate-50 rounded-lg"><span class="text-slate-400 block">硬件规格</span><strong class="font-mono text-slate-900">${s.cores}</strong></div>
          <div class="p-3 bg-slate-50 rounded-lg"><span class="text-slate-400 block">CPU / 内存</span><strong class="font-mono text-slate-900">${s.cpu}% / ${s.mem}%</strong></div>
          <div class="p-3 bg-slate-50 rounded-lg"><span class="text-slate-400 block">Load Average</span><strong class="font-mono text-slate-900">${s.load}</strong></div>
        </div>
        <div class="p-4 rounded-xl bg-slate-900 text-emerald-400 font-mono text-xs leading-relaxed">
          $ top -b -n 1 | head -n 5<br/>
          top - 11:41:50 up 142 days, 4:18, 1 user, load average: ${s.load}<br/>
          Tasks: 248 total, 2 running, 246 sleeping, 0 stopped, 0 zombie<br/>
          %Cpu(s): ${s.cpu} us, 4.2 sy, 0.0 ni, ${(100 - s.cpu - 4.2).toFixed(1)} id
        </div>
      `;
      openDrawer(`主机资源监控 · ${s.os}`, `${s.hostname} (${s.ip})`, body);
    }

    // Data Quality Detail Drawer (Raw Payload + Highlighted Anomaly Field + History)
    function openDqDetailDrawer(ruleId) {
      const r = MockDB.dqRules.find(x => x.id === ruleId) || MockDB.dqRules[0];
      const body = `
        <div class="p-4 rounded-xl bg-blue-50/60 border border-blue-200 text-xs space-y-1.5">
          <div class="font-bold text-blue-900">技术状态与业务数据质量对比结论</div>
          <div class="flex flex-wrap gap-3">
            <span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-mono font-semibold">技术状态: ${r.techStatus}</span>
            <span class="px-2 py-0.5 rounded bg-red-100 text-red-800 font-semibold">业务质量: ${r.bizStatus}</span>
          </div>
          <p class="text-slate-600 pt-1 leading-relaxed">${r.ruleDesc}</p>
        </div>

        <div>
          <div class="text-xs font-bold text-slate-800 mb-1.5 flex items-center justify-between">
            <span>异常字段定位</span>
            <span class="font-mono text-[11px] text-red-600">${r.anomalyField}</span>
          </div>
          <pre class="p-4 rounded-xl bg-slate-900 text-slate-100 font-mono text-xs overflow-x-auto leading-relaxed">${JSON.stringify(r.rawPayload, null, 2)}</pre>
        </div>

        <div>
          <div class="text-xs font-bold text-slate-800 mb-2">最近周期检测记录</div>
          <div class="border border-slate-200 rounded-lg overflow-hidden">
            <table class="w-full text-left text-xs">
              <thead class="bg-slate-50 border-b border-slate-200 text-slate-500">
                <tr><th class="py-2 px-3">检测时间</th><th class="py-2 px-3">采样返回值</th><th class="py-2 px-3">判定结果</th></tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${r.history.map(h => `
                  <tr>
                    <td class="py-2 px-3 font-mono text-slate-500">${h.time}</td>
                    <td class="py-2 px-3 font-mono text-slate-800">${h.value}</td>
                    <td class="py-2 px-3 font-medium ${h.result.includes('通过') ? 'text-emerald-600' : 'text-red-600'}">${h.result}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
      openDrawer(`数据质量异常取证 · ${r.ruleType}`, `${r.name} (${r.id})`, body);
    }

    /*************************************************************************
     * 8. INTERACTIVE MODALS (API PROBE TESTER, CREATE DQ RULE, ALERT ACTION, CONFIRM DELETE)
     *************************************************************************/
    function openModal(title, bodyHtml, footerHtml) {
      document.getElementById('modal-title').textContent = title;
      document.getElementById('modal-body').innerHTML = bodyHtml;
      document.getElementById('modal-footer').innerHTML = footerHtml;
      document.getElementById('modal-backdrop').classList.remove('hidden');
      lucide.createIcons();
    }

    function closeModal() {
      document.getElementById('modal-backdrop').classList.add('hidden');
    }

    // API Probe Tester Modal
    function openApiProbeModal(apiId = null) {
      const api = MockDB.apis.find(a => a.id === apiId) || MockDB.apis[0];
      const body = `
        <div class="grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-xs">
          <div>
            <label class="block text-slate-500 mb-1">请求方式</label>
            <select id="probe-method" class="w-full border border-slate-300 rounded-lg px-2.5 py-2 font-mono font-bold">
              <option ${api.method === 'GET' ? 'selected' : ''}>GET</option>
              <option ${api.method === 'POST' ? 'selected' : ''}>POST</option>
              <option>PUT</option>
            </select>
          </div>
          <div class="sm:col-span-3">
            <label class="block text-slate-500 mb-1">探测目标地址 (URL)</label>
            <input id="probe-url" type="text" value="https://api.opswatch.internal${api.url}" class="w-full border border-slate-300 rounded-lg px-3 py-2 font-mono" />
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <div>
            <label class="block text-slate-500 mb-1">预期 HTTP 状态码</label>
            <input type="text" value="200" class="w-full border border-slate-300 rounded-lg px-3 py-1.5 font-mono" />
          </div>
          <div>
            <label class="block text-slate-500 mb-1">响应时间阈值 (ms)</label>
            <input type="number" value="500" class="w-full border border-slate-300 rounded-lg px-3 py-1.5 font-mono" />
          </div>
          <div>
            <label class="block text-slate-500 mb-1">JSONPath 业务断言</label>
            <input type="text" value="$.code == '0000'" class="w-full border border-slate-300 rounded-lg px-3 py-1.5 font-mono" />
          </div>
        </div>

        <div class="text-xs">
          <label class="block text-slate-500 mb-1">自定义 Headers / Token 认证</label>
          <input type="text" value='{"Authorization": "Bearer ops_probe_****89a", "X-Env": "PROD"}' class="w-full border border-slate-300 rounded-lg px-3 py-1.5 font-mono text-slate-700" />
        </div>

        <div id="probe-result-box" class="hidden p-3.5 rounded-xl bg-slate-900 text-slate-100 font-mono text-xs space-y-1.5">
          <!-- Populated on Run -->
        </div>
      `;

      const footer = `
        <button onclick="closeModal()" class="px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-100">关闭</button>
        <button onclick="runSimulatedApiProbe()" class="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5">
          <i data-lucide="play" class="w-3.5 h-3.5"></i> 立即执行拨测
        </button>
      `;

      openModal(`接口在线拨测与断言调试 - ${api.name}`, body, footer);
    }

    function runSimulatedApiProbe() {
      const box = document.getElementById('probe-result-box');
      if (!box) return;
      box.classList.remove('hidden');
      box.innerHTML = `<span class="text-blue-400">正在建立 TLS 连接并发送探测报文...</span>`;
      setTimeout(() => {
        box.innerHTML = `
          <div class="flex items-center justify-between text-emerald-400 font-bold">
            <span>HTTP/1.1 200 OK · JSONPath 断言通过</span>
            <span>总耗时: 64ms (DNS: 4ms, TCP: 9ms, TTFB: 51ms)</span>
          </div>
          <pre class="text-slate-300 pt-1 overflow-x-auto">{\n  "code": "0000",\n  "message": "success",\n  "probeNode": "probe-shanghai-02",\n  "data": { "status": "HEALTHY", "checkedItems": 128 }\n}</pre>
        `;
        showToast('接口拨测执行完成：HTTP 200 且业务断言通过', 'success');
      }, 500);
    }

    // Create Data Quality Rule Modal
    function openCreateDqRuleModal() {
      const body = `
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <label class="block text-slate-600 font-medium mb-1">规则名称</label>
            <input id="new-dq-name" type="text" placeholder="例如：订单支付回调金额非空检测" class="w-full border border-slate-300 rounded-lg px-3 py-2" />
          </div>
          <div>
            <label class="block text-slate-600 font-medium mb-1">规则类型</label>
            <select id="new-dq-type" class="w-full border border-slate-300 rounded-lg px-3 py-2">
              <option>数据数量异常检测</option>
              <option>空值检测</option>
              <option>空白字符串检测</option>
              <option>必填字段缺失</option>
              <option>数值范围检测</option>
              <option>数据更新时间检测</option>
              <option>数据突变检测</option>
              <option>自定义表达式检测</option>
            </select>
          </div>
          <div>
            <label class="block text-slate-600 font-medium mb-1">监控对象 (接口 / 表 / Topic)</label>
            <input id="new-dq-target" type="text" value="POST /api/v1/orders/create" class="w-full border border-slate-300 rounded-lg px-3 py-2 font-mono" />
          </div>
          <div>
            <label class="block text-slate-600 font-medium mb-1">检测字段 (JSONPath / 列名)</label>
            <input id="new-dq-field" type="text" value="$.data.orderAmount" class="w-full border border-slate-300 rounded-lg px-3 py-2 font-mono" />
          </div>
          <div>
            <label class="block text-slate-600 font-medium mb-1">判定阈值与连续触发次数</label>
            <input id="new-dq-cond" type="text" value="值 <= 0 连续 2 次触发" class="w-full border border-slate-300 rounded-lg px-3 py-2" />
          </div>
          <div>
            <label class="block text-slate-600 font-medium mb-1">告警级别</label>
            <select id="new-dq-sev" class="w-full border border-slate-300 rounded-lg px-3 py-2">
              <option value="CRITICAL">严重 (CRITICAL)</option>
              <option value="WARNING">警告 (WARNING)</option>
            </select>
          </div>
        </div>
      `;
      const footer = `
        <button onclick="closeModal()" class="px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium">取消</button>
        <button onclick="submitNewDqRule()" class="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold">保存并启用规则</button>
      `;
      openModal('新建业务数据质量检测规则', body, footer);
    }

    function submitNewDqRule() {
      const name = document.getElementById('new-dq-name').value.trim() || '自定义核心字段完整性检测';
      const ruleType = document.getElementById('new-dq-type').value;
      const target = document.getElementById('new-dq-target').value;
      const field = document.getElementById('new-dq-field').value;
      const condition = document.getElementById('new-dq-cond').value;
      const severity = document.getElementById('new-dq-sev').value;

      MockDB.dqRules.unshift({
        id: `DQ-00${MockDB.dqRules.length + 1}`,
        name, ruleType, target, field, condition, severity,
        cycle: '每1分钟', enabled: true, status: 'NORMAL',
        lastCheck: '刚刚', techStatus: 'HTTP 200 OK', bizStatus: '首次基线采样校验通过',
        rawPayload: { status: "OK", fieldChecked: field, sampleValue: 199.00 },
        anomalyField: '无异常',
        ruleDesc: `用户自定义新建规则：${condition}`,
        history: [{ time: '刚刚', value: '校验通过', result: '正常' }]
      });
      closeModal();
      renderCurrentPage();
      showToast(`已成功创建并启用数据质量规则 [${name}]`, 'success');
    }

    // Alert Action Modal (Assign + Add Note)
    function openAlertActionModal(alertId) {
      const al = MockDB.alerts.find(a => a.id === alertId);
      if (!al) return;
      const body = `
        <div class="text-xs space-y-3">
          <div class="p-3 rounded-lg bg-slate-50 border border-slate-200 font-semibold text-slate-800">${al.title}</div>
          <div>
            <label class="block text-slate-600 font-medium mb-1">分派处理人</label>
            <select id="alert-assign-select" class="w-full border border-slate-300 rounded-lg px-3 py-2">
              <option ${al.assignee === '陈默' ? 'selected' : ''}>陈默 (SRE架构师)</option>
              <option ${al.assignee === '李娜' ? 'selected' : ''}>李娜 (支付网关负责人)</option>
              <option ${al.assignee === '张伟' ? 'selected' : ''}>张伟 (交易核心负责人)</option>
              <option ${al.assignee === '周杰' ? 'selected' : ''}>周杰 (大数据工程师)</option>
            </select>
          </div>
          <div>
            <label class="block text-slate-600 font-medium mb-1">添加处置备注 / 根因记录</label>
            <textarea id="alert-note-input" rows="3" placeholder="请输入排查进展、止损动作或关联变更单号..." class="w-full border border-slate-300 rounded-lg px-3 py-2"></textarea>
          </div>
        </div>
      `;
      const footer = `
        <button onclick="closeModal()" class="px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium">取消</button>
        <button onclick="saveAlertAction('${al.id}')" class="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold">保存处置记录</button>
      `;
      openModal(`告警协同处置 - ${al.id}`, body, footer);
    }

    function saveAlertAction(alertId) {
      const al = MockDB.alerts.find(a => a.id === alertId);
      const assignee = document.getElementById('alert-assign-select').value.split(' ')[0];
      const note = document.getElementById('alert-note-input').value.trim();
      if (al) {
        al.assignee = assignee;
        if (al.status === '待处理') al.status = '处理中';
        if (note) al.notes.push(`${new Date().toTimeString().slice(0,5)} ${assignee}: ${note}`);
      }
      closeModal();
      renderCurrentPage();
      showToast(`告警 ${alertId} 已分派给 ${assignee}`, 'success');
    }

    // Add App Modal & Confirm Delete Modal
    function openAddAppModal() {
      const body = `
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div><label class="block text-slate-600 mb-1">应用名称</label><input id="add-app-name" type="text" placeholder="例如：营销优惠券服务" class="w-full border border-slate-300 rounded-lg px-3 py-2" /></div>
          <div><label class="block text-slate-600 mb-1">应用编码</label><input id="add-app-code" type="text" placeholder="coupon-promo-svc" class="w-full border border-slate-300 rounded-lg px-3 py-2 font-mono" /></div>
          <div><label class="block text-slate-600 mb-1">所属系统域</label><input id="add-app-group" type="text" value="营销增长域" class="w-full border border-slate-300 rounded-lg px-3 py-2" /></div>
          <div><label class="block text-slate-600 mb-1">负责人</label><input id="add-app-owner" type="text" value="陈默" class="w-full border border-slate-300 rounded-lg px-3 py-2" /></div>
        </div>
      `;
      const footer = `
        <button onclick="closeModal()" class="px-4 py-2 rounded-lg border border-slate-300 text-xs">取消</button>
        <button onclick="submitAddApp()" class="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold">确认接入</button>
      `;
      openModal('新增业务监控应用', body, footer);
    }

    function submitAddApp() {
      const name = document.getElementById('add-app-name').value.trim() || '营销优惠券服务';
      const code = document.getElementById('add-app-code').value.trim() || 'coupon-promo-svc';
      const group = document.getElementById('add-app-group').value.trim() || '营销增长域';
      const owner = document.getElementById('add-app-owner').value.trim() || '陈默';

      MockDB.apps.push({
        id: `APP-${Date.now().toString().slice(-3)}`,
        name, code, group, env: 'PROD', status: 'NORMAL', cpu: 18.5, mem: 42.0, apiSuccess: 100.0, avgRt: 21, heartbeat: '刚刚', alerts: 0,
        owner, type: 'Spring Boot 3.2', address: '10.24.30.12:8080', desc: '新接入纳管的业务微服务', tags: ['新建接入'],
        jvm: { heapUsed: 1.0, heapMax: 4.0, oldGen: 28, metaspace: 40, gcCount: 2, gcTime: '0.05s', threads: 80, activeThreads: 10, deadlocks: 0, classes: 11200 },
        threadPool: [{ name: 'http-nio-8080-exec', core: 32, max: 128, active: 8, queue: 0, queueCap: 500, rejected: 0 }]
      });
      closeModal();
      renderCurrentPage();
      showToast(`应用 [${name}] 已成功接入 OpsWatch`, 'success');
    }

    function confirmDeleteApp(appId, appName) {
      openModal(
        '确认删除监控应用',
        `<div class="text-xs text-slate-600 leading-relaxed">确定要将应用 <strong class="text-slate-900">${appName} (${appId})</strong> 从监控平台移除吗？移除后将停止采集其指标与告警规则评估，此操作不可撤销。</div>`,
        `<button onclick="closeModal()" class="px-4 py-2 rounded-lg border border-slate-300 text-xs">取消</button>
         <button onclick="executeDeleteApp('${appId}', '${appName}')" class="px-4 py-2 rounded-lg bg-red-600 text-white text-xs font-semibold">确认移除</button>`
      );
    }

    function executeDeleteApp(appId, appName) {
      const idx = MockDB.apps.findIndex(a => a.id === appId);
      if (idx > -1) MockDB.apps.splice(idx, 1);
      closeModal();
      renderCurrentPage();
      showToast(`已移除应用 [${appName}]`, 'warning');
    }

    function openAddIntegrationModal() {
      const body = `
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div><label class="block text-slate-600 mb-1">接入名称</label><input id="int-name" type="text" placeholder="例如：核心业务自定义探针" class="w-full border border-slate-300 rounded-lg px-3 py-2" /></div>
          <div>
            <label class="block text-slate-600 mb-1">接入协议 / 平台类型</label>
            <select id="int-type" class="w-full border border-slate-300 rounded-lg px-3 py-2">
              <option>Prometheus</option>
              <option>OpenTelemetry</option>
              <option>SkyWalking</option>
              <option>Zabbix</option>
              <option>自定义HTTP API</option>
              <option>Webhook 推送</option>
            </select>
          </div>
          <div class="sm:col-span-2"><label class="block text-slate-600 mb-1">服务端点地址</label><input id="int-url" type="text" value="http://otel-gateway.internal:4318/v1/metrics" class="w-full border border-slate-300 rounded-lg px-3 py-2 font-mono" /></div>
        </div>
      `;
      const footer = `
        <button onclick="closeModal()" class="px-4 py-2 rounded-lg border border-slate-300 text-xs">取消</button>
        <button onclick="submitNewIntegration()" class="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold">保存并测试连接</button>
      `;
      openModal('新增第三方/自定义监控接入', body, footer);
    }

    function submitNewIntegration() {
      const name = document.getElementById('int-name').value.trim() || '自定义业务指标采集器';
      const type = document.getElementById('int-type').value;
      const url = document.getElementById('int-url').value;
      MockDB.integrations.unshift({
        id: `INT-0${MockDB.integrations.length + 1}`,
        name, type, role: '自定义统一适配器采集源', url, auth: 'Bearer Token', token: 'opw_****19f0',
        mode: '统一适配器标准协议', cycle: '30秒', status: 'NORMAL', lastSync: '刚刚'
      });
      closeModal();
      renderCurrentPage();
      showToast(`已新增接入 [${name}] 并完成握手验证`, 'success');
    }

    /*************************************************************************
     * 9. INITIALIZATION & AUTO-REFRESH TIMER
     *************************************************************************/
export function initEngine() {
  renderSidebar()
  renderCurrentPage()
  updateTimestamp()

  window.addEventListener('resize', () => {
    AppState.chartInstances.forEach(c => {
      try { c.resize(); } catch (e) {}
    });
  });

  setInterval(() => {
    if (!AppState.autoRefresh) return;
    AppState.refreshCountdown -= 1;
    if (AppState.refreshCountdown <= 0) {
      AppState.refreshCountdown = 30;
      updateTimestamp();
    }
    const lbl = document.getElementById('refresh-label');
    if (lbl) lbl.textContent = `${AppState.refreshCountdown}s`;
  }, 1000);
}

export const engine = {
  showToast,
  renderStatusBadge,
  disposeCharts,
  updateTimestamp,
  switchDomain,
  navigateTo,
  clearPresetFilter,
  renderSidebar,
  toggleMobileSidebar,
  onGlobalFilterChange,
  onGlobalSearch,
  setTimeRange,
  toggleAutoRefresh,
  manualRefresh,
  toggleUserMenu,
  getFilteredApps,
  renderCurrentPage,
  renderOverviewPage,
  inspectTopoNode,
  initOverviewCharts,
  renderAppsPage,
  renderServersPage,
  renderDatabasesPage,
  renderMiddlewaresPage,
  renderApisPage,
  initApiCharts,
  renderDataQualityPage,
  renderTracingPage,
  renderAlertsPage,
  acknowledgeAlert,
  closeAlertItem,
  renderEventsPage,
  renderCfgAppsPage,
  renderCfgIntegrationsPage,
  testIntegrationConn,
  renderCfgDataSourcesPage,
  renderCfgTargetsPage,
  renderCfgApisPage,
  renderCfgTasksPage,
  renderCfgRulesPage,
  renderCfgPoliciesPage,
  renderCfgChannelsPage,
  renderCfgUsersPage,
  renderCfgLogsPage,
  openDrawer,
  closeDrawer,
  openAppDetailDrawer,
  openAnomalyDetailDrawer,
  openServerDetailDrawer,
  openDqDetailDrawer,
  openModal,
  closeModal,
  openApiProbeModal,
  runSimulatedApiProbe,
  openCreateDqRuleModal,
  submitNewDqRule,
  openAlertActionModal,
  saveAlertAction,
  openAddAppModal,
  submitAddApp,
  confirmDeleteApp,
  executeDeleteApp,
  openAddIntegrationModal,
  submitNewIntegration
}
