import { defineStore } from 'pinia'
import { useRouter } from 'vue-router'
import { useDevStore } from '@/stores/dev.js'
import {usePusherStore} from "@/stores/pusher.js";

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: null,
    user_id: null,
    fingerprint: null,
    c_fingerprint: null,
    isAdmin: false,
    isModerator: false,

    userData: null,

    ask_verify: null,
  }),

  actions: {
    async updateUserInfo() {
      const response = await fetch(`${useDevStore().host}/users/${this.user_id}`, {
        headers: {
          Authorization: `Bearer ${this.token}`,
        },
      })
      const data = await response.json()
      this.userData = data.data
    },

    getTokenFromSession() {
      this.token = sessionStorage.getItem('token')
      this.user_id = sessionStorage.getItem('user_id')
    },

    setToken(token, userId) {
      this.token = token
      this.user_id = userId // Add user_id to the state
      sessionStorage.setItem('token', token)
      sessionStorage.setItem('user_id', userId)
      this.updateUserInfo()
      usePusherStore().initNotifier()
    },

    setVerifyID(verifyID) {
      this.ask_verify = verifyID
    },

    clearToken() {
      const router = useRouter()
      this.token = null
      this.user_id = null
      this.userData = null
      sessionStorage.removeItem('user_id')
      sessionStorage.removeItem('token')
      this.isAdmin = false
      this.isModerator = false
      usePusherStore().disconnect()
      usePusherStore().initPusher()
      router.push('/')
    },

    // ДА, ВЫГЛЯДИТ БЕСПОЛЕЗНЫМ НО НЕ ТРОЖЬ!!!!! useAuthStore().token не работает для boolean ответа
    isAuthenticated() {
      if (this.token == null) {
        return false
      }
      return !!this.token
    },

    async setIsAdmin() {
      const response = await fetch(`${useDevStore().host}/isAdmin`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.token}`,
        },
      })
      const data = await response.json()
      this.isAdmin = data.isAdmin
      this.isModerator = data.isModerator
    },

    setFingerprints(fingerprints) {
      this.fingerprint = fingerprints.main
      this.c_fingerprint = fingerprints.custom
    },
  },

  // Optionally initialize token from localStorage
  hydrate() {
    this.updateUserInfo()
    this.token = localStorage.getItem('token')
  },
})
