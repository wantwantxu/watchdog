<script setup>
// SPDX-License-Identifier: MIT
import { onMounted } from 'vue'
import { initEngine, engine } from './engine/app.js'

onMounted(() => {
  Object.assign(window, engine)
  initEngine()
})
</script>

<template>
<div class="contents">


  
  <div id="app-shell" class="app-shell">

    <div id="mobile-toast" class="absolute top-14 left-4 right-4 z-[90] pointer-events-none flex justify-center"></div>

    
    <header class="bg-white border-b border-slate-200/80 px-3.5 py-2.5 shrink-0 z-20">
      <div class="flex items-center justify-between gap-2">
        
        <div class="flex items-center gap-2 min-w-0">
          <div class="w-7 h-7 rounded-lg bg-[#165DFF] text-white flex items-center justify-center shrink-0 shadow-xs">
            <i data-lucide="activity" class="w-4 h-4"></i>
          </div>
          <div class="min-w-0">
            <div class="flex items-center gap-1.5">
              <span class="font-bold text-slate-900 text-sm tracking-tight">OpsWatch</span>
              <span class="inline-flex items-center gap-1 px-1.5 py-0.2 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-medium border border-emerald-200">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 pulse-live"></span>实时
              </span>
            </div>
          </div>
        </div>

        
        <div class="flex items-center gap-1.5">
          <button onclick="openSearchSheet()" class="p-2 rounded-xl bg-slate-100 hover:bg-slate-200/70 text-slate-600 transition" title="全局搜索">
            <i data-lucide="search" class="w-4 h-4"></i>
          </button>
          <button onclick="triggerManualRefresh()" class="px-2 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/70 text-slate-700 flex items-center gap-1 text-[11px] font-mono transition" title="刷新数据">
            <i id="header-refresh-icon" data-lucide="refresh-cw" class="w-3.5 h-3.5 text-[#165DFF]"></i>
            <span id="header-countdown">30s</span>
          </button>
        </div>
      </div>

      
      <div class="flex items-center justify-between gap-2 mt-2.5">
        
        <button onclick="openAppFilterSheet()" class="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 max-w-[175px] truncate">
          <i data-lucide="layers" class="w-3.5 h-3.5 text-[#165DFF] shrink-0"></i>
          <span id="selected-app-label" class="truncate">全部应用 (6)</span>
          <i data-lucide="chevron-down" class="w-3 h-3 text-slate-400 shrink-0"></i>
        </button>

        
        <div class="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200/80 text-[11px]">
          <button onclick="setEnv('PROD')" data-env="PROD" class="env-pill px-2 py-1 rounded-md font-semibold bg-white text-[#165DFF] shadow-2xs transition">生产</button>
          <button onclick="setEnv('STAGING')" data-env="STAGING" class="env-pill px-2 py-1 rounded-md font-medium text-slate-500 transition">测试</button>
          <button onclick="setEnv('DEV')" data-env="DEV" class="env-pill px-2 py-1 rounded-md font-medium text-slate-500 transition">开发</button>
        </div>
      </div>
    </header>

    
    <main id="mobile-viewport" class="flex-1 overflow-y-auto no-scrollbar p-3.5 space-y-3.5 pb-6">
      
    </main>

    
    <nav class="bg-white border-t border-slate-200 px-2 pt-1.5 pb-2.5 grid grid-cols-4 shrink-0 z-20 select-none">
      <button onclick="switchTab('dashboard')" data-tab="dashboard" class="tab-btn flex flex-col items-center justify-center gap-0.5 py-1 text-[#165DFF]">
        <i data-lucide="layout-dashboard" class="w-5 h-5"></i>
        <span class="text-[11px] font-semibold">监控大盘</span>
      </button>
      <button onclick="switchTab('infra')" data-tab="infra" class="tab-btn flex flex-col items-center justify-center gap-0.5 py-1 text-slate-500">
        <i data-lucide="server" class="w-5 h-5"></i>
        <span class="text-[11px] font-medium">设施与质量</span>
      </button>
      <button onclick="switchTab('alerts')" data-tab="alerts" class="tab-btn relative flex flex-col items-center justify-center gap-0.5 py-1 text-slate-500">
        <div class="relative">
          <i data-lucide="bell-ring" class="w-5 h-5"></i>
          <span id="bottom-alert-badge" class="absolute -top-1 -right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center">4</span>
        </div>
        <span class="text-[11px] font-medium">告警中心</span>
      </button>
      <button onclick="switchTab('config')" data-tab="config" class="tab-btn flex flex-col items-center justify-center gap-0.5 py-1 text-slate-500">
        <i data-lucide="sliders" class="w-5 h-5"></i>
        <span class="text-[11px] font-medium">配置与我的</span>
      </button>
    </nav>

    
    <div id="slide-page" class="absolute inset-0 bg-[#F5F7FA] z-40 hidden flex flex-col page-slide-in">
      <div class="bg-white border-b border-slate-200 px-3.5 py-2.5 flex items-center justify-between gap-2 shrink-0">
        <button onclick="closeSlidePage()" class="p-1.5 -ml-1 rounded-lg hover:bg-slate-100 text-slate-700 flex items-center gap-1 text-xs font-semibold">
          <i data-lucide="chevron-left" class="w-5 h-5"></i>
          <span>返回</span>
        </button>
        <div id="slide-page-title" class="font-bold text-sm text-slate-900 truncate max-w-[210px]">详情</div>
        <div id="slide-page-action" class="w-12 flex justify-end"></div>
      </div>
      <div id="slide-page-body" class="flex-1 overflow-y-auto no-scrollbar p-3.5 space-y-3.5 pb-8">
        
      </div>
    </div>

    
    <div id="sheet-backdrop" onclick="closeBottomSheet()" class="absolute inset-0 bg-slate-900/45 z-50 hidden transition-opacity"></div>
    <div id="bottom-sheet" class="absolute inset-x-0 bottom-0 bg-white rounded-t-2xl shadow-2xl z-50 hidden flex flex-col max-h-[82%] sheet-up">
      <div class="w-full flex justify-center pt-2.5 pb-1 shrink-0" onclick="closeBottomSheet()">
        <div class="w-10 h-1 rounded-full bg-slate-300"></div>
      </div>
      <div class="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between shrink-0">
        <h3 id="sheet-title" class="font-bold text-sm text-slate-900">操作面板</h3>
        <button onclick="closeBottomSheet()" class="p-1 rounded-lg text-slate-400 hover:bg-slate-100">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
      </div>
      <div id="sheet-body" class="p-4 overflow-y-auto no-scrollbar space-y-3.5 text-xs">
        
      </div>
    </div>

  </div>


</div>
</template>
