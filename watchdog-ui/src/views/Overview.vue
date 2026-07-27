<template>
  <div>
    <h2 class="page-title">总览</h2>
    <div class="cards" v-if="data">
      <div class="card">
        <div class="label">应用在线</div>
        <div class="value ok">{{ data.appOnline }}/{{ data.appTotal }}</div>
      </div>
      <div class="card">
        <div class="label">Agent 在线</div>
        <div class="value ok">{{ data.agentOnline }}/{{ data.agentTotal }}</div>
      </div>
      <div class="card">
        <div class="label">异常探测目标</div>
        <div class="value" :class="data.targetUnhealthy > 0 ? 'danger' : 'ok'">
          {{ data.targetUnhealthy }}/{{ data.targetTotal }}
        </div>
      </div>
      <div class="card">
        <div class="label">告警（24h / 进行中）</div>
        <div class="value">{{ data.alerts24h }} / <span class="danger">{{ data.firingAlerts }}</span></div>
      </div>
    </div>

    <div class="panel">
      <div class="toolbar">
        <strong>最近告警</strong>
        <button class="btn" @click="load">刷新</button>
      </div>
      <table>
        <thead>
          <tr>
            <th>级别</th>
            <th>标题</th>
            <th>状态</th>
            <th>时间</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="a in alerts" :key="a.id">
            <td><span class="badge" :class="levelClass(a.alertLevel)">{{ a.alertLevel }}</span></td>
            <td>{{ a.title }}</td>
            <td>{{ a.status }}</td>
            <td>{{ a.firedAt }}</td>
          </tr>
          <tr v-if="!alerts.length"><td colspan="4" class="muted">暂无告警</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import http from '../api'

const data = ref(null)
const alerts = ref([])
let timer

function levelClass(level) {
  if (level === 'ERROR' || level === 'FATAL') return 'offline'
  if (level === 'WARN') return 'warn'
  return 'online'
}

async function load() {
  data.value = await http.get('/overview')
  alerts.value = await http.get('/alerts', { params: { limit: 10 } })
}

onMounted(() => {
  load()
  timer = setInterval(load, 15000)
})
onUnmounted(() => clearInterval(timer))
</script>
