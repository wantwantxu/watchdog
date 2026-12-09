// SPDX-License-Identifier: MIT
import { defineStore } from 'pinia'
import { MockDB, NAV_CONFIG, STATUS_MAP } from '../data/mock.js'

export const useMonitorStore = defineStore('monitor', {
  state: () => ({
    db: MockDB,
    nav: NAV_CONFIG,
    statusMap: STATUS_MAP,
    appState: {
      domain: 'monitor',
      activePage: 'overview',
      selectedAppId: 'ALL',
      selectedEnv: 'PROD',
      timeRange: '1h',
      searchQuery: '',
      autoRefresh: true,
      refreshCountdown: 30,
      presetFilter: null,
      activeMwTab: 'ALL',
      selectedTraceId: 'tr-8f92a104c9e24b11',
      revealedSecrets: {},
      chartInstances: []
    },
    toasts: [],
    drawer: { open: false, subtitle: '', title: '', bodyHtml: '' },
    modal: { open: false, title: '', bodyHtml: '', footerHtml: '' }
  }),
  getters: {
    currentNavItems: (s) => s.nav[s.appState.domain]
  },
  actions: {
    pushToast(message, type = 'info') {
      const id = Date.now() + Math.random()
      this.toasts.push({ id, message, type })
      setTimeout(() => {
        const i = this.toasts.findIndex((t) => t.id === id)
        if (i >= 0) this.toasts.splice(i, 1)
      }, 3000)
    }
  }
})
