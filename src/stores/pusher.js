import { defineStore } from 'pinia'
import Pusher from 'pusher-js'
import { useDevStore } from '@/stores/dev.js'
import { useAuthStore } from '@/stores/auth.js'
import { useNotificationsStore } from '@/stores/pushNotifications.js'

export const usePusherStore = defineStore('pusher', {
  state: () => ({
    pusher: null,
    channel: null,
  }),

  actions: {
    initPusher() {
      const devStore = useDevStore()
      const notifications = useNotificationsStore()
      if (this.pusher) return

      this.pusher = new Pusher(devStore.pusherKey, {
        cluster: devStore.pusherCluster,
        authEndpoint: `${devStore.host}/broadcasting/auth`,
        auth: {
          headers: {
            Authorization: `Bearer ${sessionStorage.getItem('token')}`,
          },
        },
        encrypted: true,
      })

      this.pusher.connection.bind('connected', () => console.log('WS Connected'))
      this.pusher.connection.bind('disconnected', () => console.log('WS Disconnected'))
      this.pusher.connection.bind('error', (error) => console.log('WS Error:', error))

      this.subscribeToChannel('emergencyNews')
      this.bindEvent('notifyALL', (data) => {
        notifications.addNotification(data.type, data.message)
      })
    },

    initNotifier() {
      const authStore = useAuthStore()
      const notifications = useNotificationsStore()

      if (!authStore.isAuthenticated()) {
        notifications.addNotification('error', 'Can`t identify you!')
        return
      }

      this.subscribeToChannel(`user-Notifier-${authStore.user_id}`)
      this.bindEvent('notify', (data) => {
        notifications.addNotification(data.type, data.message)
      })
    },

    subscribeToChannel(channelName) {
      if (!this.pusher) this.initPusher()
      if (this.channel) this.pusher.unsubscribe(this.channel.name)

      this.channel = this.pusher.subscribe(channelName)
    },

    bindEvent(eventName, callback) {
      if (!this.channel) return
      this.channel.bind(eventName, callback)
    },

    unsubscribe() {
      if (this.pusher && this.channel) {
        this.pusher.unsubscribe(this.channel.name)
        this.channel = null
      }
    },

    disconnect() {
      if (this.pusher) {
        this.pusher.disconnect()
        this.pusher = null
        this.channel = null
      }
    },
  },
})
