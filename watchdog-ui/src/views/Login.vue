<template>
  <div class="login-wrap">
    <div class="login-box">
      <h1>Watchdog</h1>
      <p>监控平台管理台</p>
      <div class="form-row" style="grid-template-columns:1fr">
        <input v-model="username" placeholder="用户名" />
      </div>
      <div class="form-row" style="grid-template-columns:1fr">
        <input v-model="password" type="password" placeholder="密码" @keyup.enter="login" />
      </div>
      <button class="btn primary" style="width:100%;margin-top:8px" @click="login">登录</button>
      <div v-if="error" class="error">{{ error }}</div>
      <p class="muted" style="margin-top:14px;font-size:12px">默认账号 admin / admin123</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import http from '../api'

const router = useRouter()
const username = ref('admin')
const password = ref('admin123')
const error = ref('')

async function login() {
  error.value = ''
  try {
    const data = await http.post('/auth/login', {
      username: username.value,
      password: password.value
    })
    localStorage.setItem('wd_token', data.token)
    router.push('/')
  } catch (e) {
    error.value = e.message || '登录失败'
  }
}
</script>
