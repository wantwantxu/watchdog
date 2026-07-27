<template>
  <div>
    <h2 class="page-title">告警</h2>
    <div class="toolbar">
      <select v-model="status" @change="load">
        <option value="">全部</option>
        <option value="FIRING">进行中</option>
        <option value="RESOLVED">已恢复</option>
      </select>
      <button class="btn" @click="load">刷新</button>
    </div>
    <div class="panel">
      <table>
        <thead>
          <tr>
            <th>级别</th>
            <th>标题</th>
            <th>内容</th>
            <th>范围</th>
            <th>状态</th>
            <th>触发时间</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="a in list" :key="a.id">
            <td><span class="badge" :class="a.alertLevel === 'INFO' ? 'online' : 'offline'">{{ a.alertLevel }}</span></td>
            <td>{{ a.title }}</td>
            <td class="muted">{{ a.content }}</td>
            <td>{{ a.scopeType }} / {{ a.scopeKey }}</td>
            <td>{{ a.status }}</td>
            <td>{{ a.firedAt }}</td>
          </tr>
          <tr v-if="!list.length"><td colspan="6" class="muted">暂无告警</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import http from '../api'

const status = ref('')
const list = ref([])

async function load() {
  list.value = await http.get('/alerts', { params: { status: status.value || undefined, limit: 200 } })
}

onMounted(load)
</script>
