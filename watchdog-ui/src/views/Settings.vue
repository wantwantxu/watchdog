<template>
  <div>
    <h2 class="page-title">通知渠道</h2>
    <div class="panel">
      <div class="form-row">
        <label>名称</label>
        <input v-model="form.name" placeholder="钉钉机器人" />
      </div>
      <div class="form-row">
        <label>类型</label>
        <select v-model="form.channelType">
          <option>WEBHOOK</option>
          <option>EMAIL</option>
        </select>
      </div>
      <div class="form-row">
        <label>配置 JSON</label>
        <textarea v-model="form.configJson" rows="4" placeholder='{"url":"https://oapi.dingtalk.com/robot/send?access_token=xxx"}' />
      </div>
      <button class="btn primary" @click="create">添加渠道</button>
      <div v-if="error" class="error">{{ error }}</div>
    </div>

    <div class="panel">
      <table>
        <thead>
          <tr><th>名称</th><th>类型</th><th>配置</th><th>操作</th></tr>
        </thead>
        <tbody>
          <tr v-for="c in list" :key="c.id">
            <td>{{ c.name }}</td>
            <td>{{ c.channelType }}</td>
            <td class="muted">{{ c.configJson }}</td>
            <td><button class="btn" @click="remove(c.id)">删除</button></td>
          </tr>
          <tr v-if="!list.length"><td colspan="4" class="muted">暂无通知渠道</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import http from '../api'

const list = ref([])
const error = ref('')
const form = reactive({
  name: '',
  channelType: 'WEBHOOK',
  configJson: '{"url":""}',
  enabled: 1
})

async function load() {
  list.value = await http.get('/notify-channels')
}

async function create() {
  error.value = ''
  try {
    JSON.parse(form.configJson)
    await http.post('/notify-channels', { ...form })
    form.name = ''
    await load()
  } catch (e) {
    error.value = e.message
  }
}

async function remove(id) {
  await http.delete(`/notify-channels/${id}`)
  await load()
}

onMounted(load)
</script>
