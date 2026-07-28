<template>
  <div class="layout">
    <aside class="sider">
      <div class="brand">Watchdog</div>
      <nav class="nav">
        <router-link to="/" :class="{ active: $route.path === '/' }">总览</router-link>
        <router-link to="/instances" :class="{ active: $route.path === '/instances' }">实例</router-link>
        <router-link to="/targets" :class="{ active: $route.path === '/targets' }">探测目标</router-link>
        <router-link to="/alerts" :class="{ active: $route.path === '/alerts' }">告警</router-link>
        <router-link to="/settings" :class="{ active: $route.path === '/settings' }">配置</router-link>
      </nav>
    </aside>
    <main class="main">
      <router-view />
    </main>
  </div>
</template>
