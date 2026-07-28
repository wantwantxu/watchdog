import { createRouter, createWebHashHistory } from 'vue-router'
import Overview from './views/Overview.vue'
import Instances from './views/Instances.vue'
import Targets from './views/Targets.vue'
import Alerts from './views/Alerts.vue'
import Settings from './views/Settings.vue'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', component: Overview },
    { path: '/instances', component: Instances },
    { path: '/targets', component: Targets },
    { path: '/alerts', component: Alerts },
    { path: '/settings', component: Settings }
  ]
})

export default router
