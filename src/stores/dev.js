import { defineStore } from 'pinia'
import { useNotificationsStore } from '@/stores/pushNotifications.js'
import { useRouter } from 'vue-router'

export const useDevStore = defineStore('devStore', {
  state: () => ({
    dev: false,

    pusherCluster: 'eu',
    pusherKey: 'c99fad2f51f6408f6964',

    version: 'Release_0.6',
    viewVersion: null,

    host: 'http://127.0.0.1:8000/api',
  }),
  actions: {
    async getVersionInfo() {
      const rawVersion = this.version
      const response = await fetch(`${this.host}/version/${this.version}`, {
        method: 'GET',
      })

      const data = await response.json()
      console.log(data.status)

      if (data.status === 'ok' || data.status === 'update_required') {
        this.viewVersion = data.version_info.name
        if (data.status === 'update_required') {
          useNotificationsStore().addNotification('Info', data.message)
        }
      } else if (data.status === 'error') {
        switch (data.ERR_CODE) {
          case 'NOT_FOUND':
            useNotificationsStore().addNotification(
              'Error',
              'Need Initialize version before use',
            )
            this.viewVersion = `NotIndexed | ${rawVersion}`
            break
          case 'NO_ACCESS': {
            console.log(`NO_ACCESS Redirect here`)
            this.viewVersion = data.version_info.name
            useNotificationsStore().addNotification(
              'Error',
              data.message,
            )
            break
          }
        }
      }
    },
  },
})
