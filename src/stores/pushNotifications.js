import { defineStore } from 'pinia'

export const useNotificationsStore = defineStore('NotificationsFunction', {
  state: () => ({
    Notifications: [],
    NotificationsStateUpdate: false,
  }),

  actions: {
    addNotification(type, payload) {
      let newNotificationIndex = this.Notifications.length
      this.Notifications.push({type, 'message': payload})
      setTimeout(() => {
        this.Notifications[newNotificationIndex] = null
      }, 10000)
    },

    RequestToUpdateNotificationState() {
      this.NotificationsStateUpdate = true
    },

    ConfirmNotificationState() {
      this.NotificationsStateUpdate = false
    },
  },
})
