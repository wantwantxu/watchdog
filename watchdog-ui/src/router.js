import { createRouter, createWebHashHistory } from 'vue-router'
import Overview from './views/Overview.vue'
import Instances from './views/Instances.vue'
import Targets from './views/Targets.vue'
import Alerts from './views/Alerts.vue'
import Settings from './views/Settings.vue'
import Login from './views/Login.vue'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/login', component: Login },
    { path: '/', component: Overview },
    { path: '/instances', component: Instances },
    { path: '/targets', component: Targets },
    { path: '/alerts', component: Alerts },
    { path: '/settings', component: Settings }
  ]
})

router.beforeEach((to, _from, next) => {
  if (to.path !== '/login' && !localStorage.getItem('wd_token')) {
    next('/login')
  } else {
    next()
  }
})

export default router
