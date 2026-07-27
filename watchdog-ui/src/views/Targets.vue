<template>
  <div>
    <h2 class="page-title">探测目标</h2>
    <div class="toolbar">
      <select v-model="type" @change="load">
        <option value="">全部类型</option>
        <option>NGINX</option>
        <option>REDIS</option>
        <option>DATABASE</option>
        <option>MQTT</option>
        <option>BUSINESS</option>
        <option>HTTP</option>
        <option>TCP</option>
      </select>
      <button class="btn" @click="load">刷新</button>
      <button class="btn primary" @click="showForm = !showForm">新增目标</button>
    </div>

    <div class="panel" v-if="showForm">
      <div class="form-row"><label>名称</label><input v-model="form.name" /></div>
      <div class="form-row">
        <label>类型</label>
        <select v-model="form.type">
          <option>REDIS</option><option>DATABASE</option><option>MQTT</option>
          <option>NGINX</option><option>HTTP</option><option>TCP</option><option>BUSINESS</option>
        </select>
      </div>
      <div class="form-row">
        <label>探测来源</label>
        <select v-model="form.probeSource">
          <option>SERVER</option>
          <option>AGENT</option>
        </select>
      </div>
      <div class="form-row"><label>Host</label><input v-model="form.host" /></div>
      <div class="form-row"><label>Port</label><input v-model.number="form.port" type="number" /></div>
      <div class="form-row"><label>JDBC URL</label><input v-model="form.jdbcUrl" /></div>
      <div class="form-row"><label>Username</label><input v-model="form.username" /></div>
      <div class="form-row"><label>Password</label><input v-model="form.password" type="password" /></div>
      <div class="form-row"><label>Broker URL</label><input v-model="form.brokerUrl" /></div>
      <div class="form-row"><label>Status URL</label><input v-model="form.statusUrl" /></div>
      <div class="form-row"><label>HTTP URL</label><input v-model="form.httpUrl" /></div>
      <div class="form-row"><label>SQL</label><textarea v-model="form.sqlText" rows="2" /></div>
      <div class="form-row"><label>Warn 阈值</label><input v-model.number="form.warnThreshold" type="number" /></div>
      <div class="form-row"><label>Error 阈值</label><input v-model.number="form.errorThreshold" type="number" /></div>
      <button class="btn primary" @click="create">保存</button>
      <div v-if="error" class="error">{{ error }}</div>
    </div>

    <div class="panel">
      <table>
        <thead>
          <tr>
            <th>名称</th>
            <th>类型</th>
            <th>来源</th>
            <th>健康</th>
            <th>延迟</th>
            <th>值</th>
            <th>消息</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="t in list" :key="t.id">
            <td>{{ t.name }}</td>
            <td>{{ t.type }}</td>
            <td>{{ t.probeSource }}</td>
            <td>
              <span class="badge" :class="t.lastHealthy === 1 ? 'online' : (t.lastHealthy === 0 ? 'offline' : 'warn')">
                {{ t.lastHealthy === 1 ? 'OK' : (t.lastHealthy === 0 ? 'FAIL' : 'N/A') }}
              </span>
            </td>
            <td>{{ t.lastLatencyMs ?? '-' }} ms</td>
            <td>{{ t.lastValue ?? '-' }}</td>
            <td class="muted">{{ t.lastMessage }}</td>
            <td>
              <button class="btn" v-if="t.probeSource === 'SERVER'" @click="probe(t.id)">立即探测</button>
              <button class="btn" @click="remove(t.id)">删除</button>
            </td>
          </tr>
          <tr v-if="!list.length"><td colspan="8" class="muted">暂无目标</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import http from '../api'

const type = ref('')
const list = ref([])
const showForm = ref(false)
const error = ref('')
const form = reactive({
  name: '',
  type: 'REDIS',
  probeSource: 'SERVER',
  host: '127.0.0.1',
  port: 6379,
  jdbcUrl: '',
  username: '',
  password: '',
  brokerUrl: '',
  statusUrl: '',
  httpUrl: '',
  sqlText: '',
  warnThreshold: null,
  errorThreshold: null,
  enabled: 1,
  timeoutMs: 5000
})

async function load() {
  list.value = await http.get('/targets', { params: { type: type.value || undefined } })
}

async function create() {
  error.value = ''
  try {
    await http.post('/targets', { ...form })
    showForm.value = false
    await load()
  } catch (e) {
    error.value = e.message
  }
}

async function remove(id) {
  await http.delete(`/targets/${id}`)
  await load()
}

async function probe(id) {
  await http.post(`/targets/${id}/probe`)
  await load()
}

onMounted(load)
</script>
