<template>
  <div>
    <h2 class="page-title">实例</h2>
    <div class="toolbar">
      <select v-model="type" @change="load">
        <option value="">全部</option>
        <option value="APP">应用</option>
        <option value="AGENT">Agent</option>
      </select>
      <button class="btn" @click="load">刷新</button>
    </div>
    <div class="panel">
      <table>
        <thead>
          <tr>
            <th>名称</th>
            <th>实例 ID</th>
            <th>类型</th>
            <th>IP / Host</th>
            <th>状态</th>
            <th>最近心跳</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="i in list" :key="i.id">
            <td>{{ i.appName }}</td>
            <td class="muted">{{ i.instanceId }}</td>
            <td>{{ i.instanceType }}</td>
            <td>{{ i.ip }} / {{ i.hostname }}</td>
            <td>
              <span class="badge" :class="i.status === 'ONLINE' ? 'online' : 'offline'">{{ i.status }}</span>
            </td>
            <td>{{ i.lastHeartbeat }}</td>
          </tr>
          <tr v-if="!list.length"><td colspan="6" class="muted">暂无实例，请接入 client 或启动 agent</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import http from '../api'

const type = ref('')
const list = ref([])

async function load() {
  list.value = await http.get('/instances', { params: { type: type.value || undefined } })
}

onMounted(load)
</script>
