<script setup>
// SPDX-License-Identifier: MIT
import { onMounted, onBeforeUnmount } from 'vue'
import { initEngine, bindStore, engine } from './engine/pc.js'
import { useMonitorStore } from './stores/monitor.js'

const store = useMonitorStore()

onMounted(() => {
  bindStore(store)
  Object.assign(window, engine)
  // Inline onclick handlers in rendered fragments mutate AppState directly.
  window.AppState = store.appState
  initEngine()
})
onBeforeUnmount(() => {
  store.appState.chartInstances.forEach((c) => { try { c.dispose() } catch (e) {} })
  store.appState.chartInstances = []
})
</script>

<template>
<div class="contents">


  
  <div id="toast-container" class="fixed top-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none"></div>

  
  <div class="flex flex-1 h-full overflow-hidden">
    
    <aside id="sidebar" class="w-64 bg-white border-r border-[#E4E7ED] flex flex-col shrink-0 transition-all duration-200 z-30 hidden lg:flex">
      
      <div class="h-14 px-5 flex items-center justify-between border-b border-[#E4E7ED] shrink-0">
        <div class="flex items-center gap-2.5 cursor-pointer" onclick="navigateTo('overview')">
          <div class="w-8 h-8 rounded-lg bg-[#2563EB] flex items-center justify-center text-white shadow-sm">
            <i data-lucide="activity" class="w-5 h-5"></i>
          </div>
          <div>
            <div class="font-bold text-slate-900 text-base tracking-tight leading-none">OpsWatch</div>
            <div class="text-[11px] text-slate-400 font-medium mt-0.5">综合应用运行监控平台</div>
          </div>
        </div>
        <span class="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">v3.4</span>
      </div>

      
      <div class="p-3 border-b border-[#E4E7ED] bg-slate-50/70">
        <div class="grid grid-cols-2 gap-1 p-1 bg-slate-200/70 rounded-lg text-xs font-medium">
          <button id="domain-btn-monitor" onclick="switchDomain('monitor')" class="py-1.5 px-2 rounded-md flex items-center justify-center gap-1.5 transition bg-white text-[#2563EB] shadow-sm font-semibold">
            <i data-lucide="radar" class="w-3.5 h-3.5"></i>
            <span>监控中心</span>
          </button>
          <button id="domain-btn-config" onclick="switchDomain('config')" class="py-1.5 px-2 rounded-md flex items-center justify-center gap-1.5 transition text-slate-600 hover:text-slate-900">
            <i data-lucide="sliders" class="w-3.5 h-3.5"></i>
            <span>配置中心</span>
          </button>
        </div>
      </div>

      
      <nav id="sidebar-nav" class="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
        
      </nav>

      
      <div class="p-3 border-t border-[#E4E7ED] bg-slate-50/50 text-xs text-slate-500">
        <div class="flex items-center justify-between mb-1">
          <span class="flex items-center gap-1.5 font-medium text-slate-700">
            <span class="w-2 h-2 rounded-full bg-emerald-500 pulse-dot"></span>
            采集引擎在线
          </span>
          <span class="font-mono text-[11px] text-slate-400">99.98%</span>
        </div>
        <div class="text-[11px] text-slate-400 flex justify-between">
          <span>节点: ops-core-01</span>
          <span>延迟: 12ms</span>
        </div>
      </div>
    </aside>

    
    <div id="mobile-sidebar-backdrop" onclick="toggleMobileSidebar()" class="fixed inset-0 bg-slate-900/40 z-40 hidden lg:hidden"></div>
    <aside id="mobile-sidebar" class="fixed inset-y-0 left-0 w-64 bg-white border-r border-[#E4E7ED] z-50 transform -translate-x-full transition-transform duration-200 flex flex-col lg:hidden">
      <div class="h-14 px-4 flex items-center justify-between border-b border-[#E4E7ED]">
        <div class="flex items-center gap-2">
          <div class="w-7 h-7 rounded-lg bg-[#2563EB] flex items-center justify-center text-white">
            <i data-lucide="activity" class="w-4 h-4"></i>
          </div>
          <span class="font-bold text-slate-900">OpsWatch</span>
        </div>
        <button onclick="toggleMobileSidebar()" class="p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>
      <div class="p-3 border-b border-[#E4E7ED]">
        <div class="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg text-xs font-medium">
          <button onclick="switchDomain('monitor')" class="mobile-dom-mon py-1.5 rounded bg-white text-[#2563EB] shadow-sm font-semibold">监控中心</button>
          <button onclick="switchDomain('config')" class="mobile-dom-cfg py-1.5 rounded text-slate-600">配置中心</button>
        </div>
      </div>
      <nav id="mobile-sidebar-nav" class="flex-1 overflow-y-auto px-3 py-3 space-y-0.5"></nav>
    </aside>

    
    <div class="flex-1 flex flex-col min-w-0 overflow-hidden">
      
      <header class="h-14 bg-white border-b border-[#E4E7ED] px-4 lg:px-6 flex items-center justify-between gap-3 shrink-0 z-20">
        
        <div class="flex items-center gap-2.5 min-w-0">
          <button onclick="toggleMobileSidebar()" class="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100">
            <i data-lucide="menu" class="w-5 h-5"></i>
          </button>

          
          <div class="relative flex items-center">
            <i data-lucide="layers" class="w-4 h-4 text-slate-400 absolute left-2.5 pointer-events-none"></i>
            <select id="global-app-select" onchange="onGlobalFilterChange()" class="pl-8 pr-7 py-1.5 text-xs sm:text-sm bg-slate-50 hover:bg-slate-100/80 border border-[#E4E7ED] rounded-lg text-slate-800 font-medium focus:outline-none focus:border-[#2563EB] transition cursor-pointer">
              <option value="ALL">全部应用 (6)</option>
              <option value="APP-ORD">订单核心服务 (Order-Service)</option>
              <option value="APP-PAY">统一支付网关 (Payment-Gateway)</option>
              <option value="APP-USR">用户中心服务 (User-Center)</option>
              <option value="APP-INV">库存同步引擎 (Inventory-Sync)</option>
              <option value="APP-DAT">实时数据管道 (Data-Pipeline)</option>
              <option value="APP-RPT">财务报表服务 (Finance-Report)</option>
            </select>
          </div>

          
          <div class="relative flex items-center">
            <select id="global-env-select" onchange="onGlobalFilterChange()" class="px-2.5 py-1.5 text-xs sm:text-sm bg-slate-50 hover:bg-slate-100/80 border border-[#E4E7ED] rounded-lg text-slate-800 font-medium focus:outline-none focus:border-[#2563EB] transition cursor-pointer">
              <option value="PROD">生产环境 (PROD)</option>
              <option value="STAGING">预发/测试 (STAGING)</option>
              <option value="DEV">开发环境 (DEV)</option>
            </select>
          </div>
        </div>

        
        <div class="flex items-center gap-2 sm:gap-3">
          
          <div class="relative hidden md:block w-48 xl:w-64">
            <i data-lucide="search" class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"></i>
            <input id="global-search-input" type="text" oninput="onGlobalSearch(this.value)" placeholder="搜索应用、IP、接口、TraceId..." class="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-[#E4E7ED] rounded-lg focus:bg-white focus:outline-none focus:border-[#2563EB] transition" />
          </div>

          
          <div class="hidden sm:flex items-center bg-slate-100 p-0.5 rounded-lg border border-[#E4E7ED] text-xs">
            <button onclick="setTimeRange('15m')" data-tr="15m" class="tr-btn px-2 py-1 rounded-md font-medium text-slate-600 hover:text-slate-900">15m</button>
            <button onclick="setTimeRange('1h')" data-tr="1h" class="tr-btn px-2 py-1 rounded-md font-semibold bg-white text-[#2563EB] shadow-sm">1h</button>
            <button onclick="setTimeRange('6h')" data-tr="6h" class="tr-btn px-2 py-1 rounded-md font-medium text-slate-600 hover:text-slate-900">6h</button>
            <button onclick="setTimeRange('24h')" data-tr="24h" class="tr-btn px-2 py-1 rounded-md font-medium text-slate-600 hover:text-slate-900">24h</button>
            <button onclick="setTimeRange('7d')" data-tr="7d" class="tr-btn px-2 py-1 rounded-md font-medium text-slate-600 hover:text-slate-900">7d</button>
          </div>

          
          <button id="auto-refresh-btn" onclick="toggleAutoRefresh()" title="自动刷新开关 (30s)" class="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#E4E7ED] bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition">
            <i id="refresh-icon" data-lucide="refresh-cw" class="w-3.5 h-3.5 text-emerald-600"></i>
            <span id="refresh-label" class="hidden xl:inline font-mono text-[11px]">30s</span>
          </button>

          
          <button onclick="navigateTo('alerts')" class="relative p-2 rounded-lg border border-[#E4E7ED] bg-white hover:bg-slate-50 text-slate-600 transition" title="未处理告警">
            <i data-lucide="bell" class="w-4 h-4"></i>
            <span id="topbar-alert-badge" class="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center shadow-sm">5</span>
          </button>

          
          <div class="relative">
            <button onclick="toggleUserMenu()" class="flex items-center gap-2 pl-2 pr-2.5 py-1 rounded-lg hover:bg-slate-100 transition">
              <div class="w-7 h-7 rounded-full bg-blue-600 text-white text-xs font-semibold flex items-center justify-center">陈</div>
              <div class="hidden xl:block text-left">
                <div class="text-xs font-semibold text-slate-800 leading-tight">陈默 (SRE架构师)</div>
                <div class="text-[10px] text-slate-400">平台管理员</div>
              </div>
              <i data-lucide="chevron-down" class="w-3.5 h-3.5 text-slate-400"></i>
            </button>
            <div id="user-dropdown" class="hidden absolute right-0 mt-1.5 w-48 bg-white border border-[#E4E7ED] rounded-xl shadow-lg py-1.5 z-50 text-xs">
              <div class="px-3 py-2 border-b border-slate-100">
                <div class="font-semibold text-slate-800">陈默</div>
                <div class="text-slate-400">chenmo@opswatch.io</div>
              </div>
              <button onclick="switchDomain('config'); navigateTo('cfg-users'); toggleUserMenu()" class="w-full text-left px-3 py-2 hover:bg-slate-50 text-slate-700 flex items-center gap-2">
                <i data-lucide="shield" class="w-3.5 h-3.5 text-slate-400"></i> 权限与角色管理
              </button>
              <button onclick="switchDomain('config'); navigateTo('cfg-logs'); toggleUserMenu()" class="w-full text-left px-3 py-2 hover:bg-slate-50 text-slate-700 flex items-center gap-2">
                <i data-lucide="file-text" class="w-3.5 h-3.5 text-slate-400"></i> 个人操作审计日志
              </button>
              <button onclick="manualRefresh(); toggleUserMenu()" class="w-full text-left px-3 py-2 hover:bg-slate-50 text-blue-600 flex items-center gap-2 border-t border-slate-100 mt-1 pt-2">
                <i data-lucide="zap" class="w-3.5 h-3.5"></i> 立即同步全量指标
              </button>
            </div>
          </div>
        </div>
      </header>

      
      <div class="bg-white/70 border-b border-[#E4E7ED] px-4 lg:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
        <div class="flex items-center gap-2 text-slate-500">
          <span id="breadcrumb-domain" class="font-semibold text-slate-700">监控中心</span>
          <i data-lucide="chevron-right" class="w-3.5 h-3.5 text-slate-400"></i>
          <span id="breadcrumb-page" class="font-semibold text-[#2563EB]">综合监控</span>
          <span id="active-filter-pill" class="hidden ml-2 px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-[11px] font-medium flex items-center gap-1">
            <span id="active-filter-text"></span>
            <button onclick="clearPresetFilter()" class="hover:text-blue-900 ml-1">&times;</button>
          </span>
        </div>
        <div class="flex items-center gap-3 text-slate-500">
          <span>时间窗口: <strong id="display-timerange" class="text-slate-700 font-medium">最近 1 小时</strong></span>
          <span class="hidden sm:inline text-slate-300">|</span>
          <span class="hidden sm:inline">最后更新: <span id="last-updated-time" class="font-mono text-slate-700">--:--:--</span></span>
        </div>
      </div>

      
      <main id="main-content" class="flex-1 overflow-y-auto p-4 lg:p-6 space-y-5">
        
      </main>
    </div>
  </div>

  
  <div id="drawer-backdrop" onclick="closeDrawer()" class="fixed inset-0 bg-slate-900/35 z-40 hidden transition-opacity"></div>
  <div id="detail-drawer" class="fixed inset-y-0 right-0 w-full max-w-3xl bg-white border-l border-[#E4E7ED] shadow-2xl z-50 hidden flex flex-col drawer-enter">
    <div class="px-6 py-4 border-b border-[#E4E7ED] flex items-center justify-between bg-slate-50/60 shrink-0">
      <div class="min-w-0 pr-4">
        <div id="drawer-subtitle" class="text-xs font-medium text-slate-500 mb-0.5">详情面板</div>
        <h2 id="drawer-title" class="text-base sm:text-lg font-bold text-slate-900 truncate">对象详情</h2>
      </div>
      <button onclick="closeDrawer()" class="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition">
        <i data-lucide="x" class="w-5 h-5"></i>
      </button>
    </div>
    <div id="drawer-body" class="flex-1 overflow-y-auto p-6 space-y-5">
      
    </div>
  </div>

  
  <div id="modal-backdrop" onclick="closeModal()" class="fixed inset-0 bg-slate-900/45 z-50 hidden flex items-center justify-center p-4">
    <div id="modal-box" onclick="event.stopPropagation()" class="bg-white border border-[#E4E7ED] rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col modal-enter overflow-hidden">
      <div class="px-6 py-4 border-b border-[#E4E7ED] flex items-center justify-between bg-slate-50/70 shrink-0">
        <h3 id="modal-title" class="text-base font-bold text-slate-900">操作弹窗</h3>
        <button onclick="closeModal()" class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
      </div>
      <div id="modal-body" class="p-6 overflow-y-auto flex-1 space-y-4">
        
      </div>
      <div id="modal-footer" class="px-6 py-3.5 border-t border-[#E4E7ED] bg-slate-50/70 flex items-center justify-end gap-2.5 shrink-0">
        
      </div>
    </div>
  </div>

  
  <div class="fixed top-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none">
    <div v-for="t in store.toasts" :key="t.id"
      class="pointer-events-auto flex items-center gap-2.5 px-4 py-2.5 rounded-lg shadow-lg border text-xs font-medium"
      :class="{
        'bg-slate-900 text-white border-slate-700': t.type === 'info',
        'bg-emerald-600 text-white border-emerald-500': t.type === 'success',
        'bg-amber-500 text-white border-amber-400': t.type === 'warning',
        'bg-red-600 text-white border-red-500': t.type === 'error'
      }">
      <span>{{ t.message }}</span>
    </div>
  </div>
</div>
</template>
