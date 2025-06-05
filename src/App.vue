<script setup>
import { RouterLink, RouterView } from 'vue-router'
import { useAuthStore } from './stores/auth'
import {ref, onMounted, onBeforeUnmount, watch, computed} from 'vue'
import { useContextAditionsActionsStore } from './stores/contextFunctions'
import { useNotificationsStore } from '@/stores/pushNotifications.js'
import { useDevStore } from '@/stores/dev.js'
import Pusher from 'pusher-js'
import { ClientJS } from 'clientjs'
import { useRoute } from 'vue-router'
import router from './router'
import FingerprintJS from '@fingerprintjs/fingerprintjs'
import { useTheme } from 'vuetify'
import {usePusherStore} from "@/stores/pusher.js";

const isNoMoreTrust = ref(false)
const notifications = ref([])
const isDialogOpen = ref(false)
const trustedUserData = ref(null)
const client = new ClientJS()
const fpPromise = FingerprintJS.load()
const authStore = useAuthStore()
const contextActionsStore = useContextAditionsActionsStore()
const notificationsStore = useNotificationsStore()
const contextmenu = ref(false)
const socket = ref(null)
const channel = ref(null)
let connectNotifySocket = null
const isSettingModalShowed = ref(false)
const selectedTheme = ref('dark')
const theme = useTheme()
const userDropItems = computed(() => [
  { title: 'Профиль', pageName: '/profile', condition: true },
  { title: 'Админ панель', pageName: '/admin', condition: useAuthStore().isAdmin },
  { title: 'Выйти', pageName: '/', action: useAuthStore().clearToken, condition: true },
])

const themes = [
  {
    title: 'Тёмная',
    value: 'dark',
  },
  {
    title: 'Светлая',
    value: 'light',
  },
]
const contextMenuFunctional = [
  // {
  //   name: 'Action1',
  //   action: async function () {
  //     console.log('action1')
  //   },
  // },
  // {
  //   name: 'Action2',
  //   action: async function () {
  //     console.log('action2')
  //   },
  // },
]
const contextMenuPosition = ref({ x: 0, y: 0 })

watch(
  trustedUserData,
  (newValue) => {
    if (!isNoMoreTrust.value) {
      isDialogOpen.value = !!newValue
    }
  },
  { immediate: true },
)

watch(
  selectedTheme,
  (newTheme) => {
    theme.global.name.value = newTheme
  },
  { immediate: true },
)

watch(selectedTheme, (newTheme) => {
  theme.global.name.value = newTheme
  localStorage.setItem('site-theme', newTheme)
  document.documentElement.setAttribute('data-theme', newTheme)
})

async function statInformationSent(path_to, path_from) {
  try {
    const fp = await fpPromise
    const visitor_Data = await fp.get()
    let response = await fetch(`${useDevStore().host}/access`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        fingerprint_m: String(client.getFingerprint()),
        fingerprint_c: String(client.getCustomFingerprint()),
        useragent: client.getUserAgent(),
        path_to: path_to.fullPath,
        path_from: path_from.fullPath,
        primary_account: authStore.isAuthenticated() ? authStore.user_id : null,
        visitor_id: visitor_Data.visitorId,
        visitor_score: visitor_Data.confidence.score,
        route: window.location.pathname,
      }),
    })

    let data = await response.json()

    console.log(data)

    if (data.status == 'ask_verify') {
      useAuthStore().setVerifyID(data.user_id)
    } else if (data.status == 'trusted_user') {
      trustedUserData.value = data.data
    }
  } catch (e) {
    console.log(e)
  }
}

router.afterEach((to, from) => {
  statInformationSent(to, from)
})

authStore.getTokenFromSession()

document.addEventListener(
  'contextmenu',
  function (e) {
    e.preventDefault()
    const rect = document.body.getBoundingClientRect()
    const x = Math.max(rect.left, Math.min(e.clientX, rect.right / 1.1))
    const y = Math.min(e.clientY - rect.top, rect.bottom / 1.5 - rect.top)
    contextMenuPosition.value = { x, y }
    contextmenu.value = true
  },
  false,
)

const closeContextMenu = () => {
  contextmenu.value = false
  contextActionsStore.clearDoubleAction()
}

onMounted(() => {
  usePusherStore().initPusher()
  document.addEventListener('click', closeContextMenu)
  if (!useDevStore().viewVersion) {
    useDevStore().getVersionInfo()
  }
  if (useAuthStore().isAuthenticated()) {
    useAuthStore().setIsAdmin()
    useAuthStore().updateUserInfo()
  }
  const savedTheme = localStorage.getItem('site-theme')
  if (savedTheme && ['dark', 'light'].includes(savedTheme)) {
    selectedTheme.value = savedTheme
    theme.global.name.value = savedTheme
  }
})

onBeforeUnmount(() => {
  document.removeEventListener('click', closeContextMenu)
})

authStore.setFingerprints({ main: client.getFingerprint(), custom: client.getCustomFingerprint() })

window.addEventListener('offline', () =>
  useNotificationsStore().addNotification(
    'Error',
    'No internet connection. Please check your connection and try again.',
  ),
)
</script>

<template>
  <v-app :class="theme.global.name.value === 'dark' ? 'theme--dark' : 'theme--light'">
    <head>
      meta
    </head>
    <div v-if="useDevStore().dev" id="wip">WIP | Version: {{ useDevStore().viewVersion }}</div>

    <v-app-bar elevation="4" color="#1e1e1e" density="comfortable">
      <v-container class="d-flex align-center justify-space-between">
        <div class="d-flex align-center">
          <v-img :width="40" aspect-ratio="1/1" cover src="/logo.png" class="mr-2"></v-img>
          <span class="text-h6 font-weight-bold">NewRise</span>
        </div>

        <v-btn text :to="{ name: 'home' }" class="text-white">Главная</v-btn>
        <v-btn text :to="{ name: 'forumthemes' }" class="text-white">Форумы</v-btn>

        <v-spacer></v-spacer>

        <div v-if="authStore.isAuthenticated()" class="d-flex align-center">
          <v-menu activator="parent">
            <v-list class="header-list">
              <template v-for="(item, index) in userDropItems">
                <RouterLink @click="item.action" :to="item.pageName" v-if="item.condition">
                  <v-list-item :key="index" :value="index">
                    <v-list-item-title>{{ item.title }}</v-list-item-title>
                  </v-list-item>
                </RouterLink>
              </template>
            </v-list>
          </v-menu>
          <span class="mr-2">{{ useAuthStore().userData?.name || 'Гость' }}</span>
          <v-avatar size="40">
            <v-img
              class="mx-auto"
              height="300"
              max-width="500"
              :src="useAuthStore().userData?.avatar?.path ?? '/placeholders/users/default.png'"
            >
              <template v-slot:placeholder>
                <div class="d-flex align-center justify-center fill-height">
                  <v-progress-circular color="grey-lighten-4" indeterminate></v-progress-circular>
                </div>
              </template>
              <template v-slot:error>
                <v-img class="mx-auto" src="/placeholders/users/default.png"></v-img>
              </template>
            </v-img>
          </v-avatar>
          <v-icon icon="mdi-menu-down"></v-icon>
        </div>
        <RouterLink v-else :to="{ name: 'login' }">
          <v-btn variant="outlined" color="white">Войти</v-btn>
        </RouterLink>
        <v-btn @click="isSettingModalShowed = true" icon="mdi-cog" variant="plain"></v-btn>
      </v-container>
    </v-app-bar>

    <v-dialog v-model="isDialogOpen" max-width="500">
      <v-card
        append-icon="mdi-arrow-right"
        class="mx-auto login-variant"
        max-width="440"
        subtitle="Возможно это вы?"
        :title="`Войти как ${trustedUserData.name}?`"
      >
        <template v-slot:prepend>
          <v-avatar size="50">
            <v-img
              class="mx-auto"
              height="300"
              max-width="500"
              :src="trustedUserData.avatar?.path ?? '/placeholders/users/default.png'"
            >
              <template v-slot:placeholder>
                <div class="d-flex align-center justify-center fill-height">
                  <v-progress-circular color="grey-lighten-4" indeterminate></v-progress-circular>
                </div>
              </template>
              <template v-slot:error>
                <v-img class="mx-auto" src="/placeholders/users/default.png"></v-img>
              </template>
            </v-img>
          </v-avatar>
        </template>
      </v-card>
      <hr />
      <div class="d-flex align-center justify-space-between">
        <v-btn
          color="error"
          @click="
            isNoMoreTrust = true;
            isDialogOpen = false;
          "
        >
          Больше не предлагать
        </v-btn>
        <v-btn color="primary"> Войти </v-btn>
      </div>
    </v-dialog>

    <div @contextmenu.prevent="contextmenu = true">
      <RouterView />
    </div>

    <div class="notify-windows">
      <template v-for="(item, index) in notificationsStore.Notifications" :key="index">
        <v-alert
          v-if="item"
          closable
          :title="item.title || item.type"
          :text="item.message"
          :type="item.type.toLowerCase()"
          variant="tonal"
        ></v-alert>
      </template>
    </div>

    <div
      v-if="contextmenu"
      class="context-menu"
      tabindex="0"
      :style="{ top: contextMenuPosition.y + 'px', left: contextMenuPosition.x + 'px' }"
    >
      <ul>
        <li
          v-for="(contextAction, contextActionIndex) in contextMenuFunctional"
          :key="contextActionIndex"
          @click="contextAction.action"
        >
          {{ contextAction.name }}
        </li>
        <hr v-if="contextActionsStore.actions" />
        <div v-if="contextActionsStore.actions">
          <li
            v-for="(addAction, addActionIndex) in contextActionsStore.actions"
            :key="addActionIndex"
            @click="addAction.action"
          >
            {{ addAction.name }}
          </li>
        </div>

        <hr v-if="contextActionsStore.DoubleActions" />
        <div v-if="contextActionsStore.DoubleActions">
          <li
            v-for="(addAction, addActionIndex) in contextActionsStore.DoubleActions"
            :key="addActionIndex"
            @click="addAction.action"
          >
            {{ addAction.name }}
          </li>
        </div>
      </ul>
    </div>

    <v-dialog v-model="isSettingModalShowed" max-width="400">
      <v-card>
        <v-card-title>Настройка сайта </v-card-title>
        <v-divider></v-divider>
        <v-card-text>
          <v-select
            v-model="selectedTheme"
            label="Тема"
            :items="themes"
            item-title="title"
            item-value="value"
          >
          </v-select>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="primary" text @click="isSettingModalShowed = false">Закрыть</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-app>
</template>

<style>
body {
  background-color: var(--bg-color);
  color: var(--text-color);
  transition: background-color 0.3s ease, color 0.3s ease;
}

body {
  min-height: 100vh;
  position: relative;
  display: flex;
  flex-direction: column;
  margin: 0;
  font-family: 'Roboto', sans-serif;
}

body {
  transition:
    background-color 0.3s ease,
    color 0.3s ease;
}

.theme--dark {
  --bg-color: #121212;
  --text-color: #e0e0e0;
}

.theme--light {
  --bg-color: #ffffff;
  --text-color: #121212;
}

/* Navigation styles */
.navbar {
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.navbar-brand {
  font-weight: bold;
  font-size: 1.5rem;
  display: flex;
}
.navbar-brand p {
  margin: 0;
  padding: 0 0 0 1lvw;
}

.nav-link {
  font-weight: 500;
  transition: color 0.3s ease;
}

.nav-link:hover {
  color: #e9ecef !important;
}

.context-menu {
  position: absolute;
  background-color: white;
  border: 1px solid #ccc;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  z-index: 1000;
  padding: 10px;
  width: 150px;
}

.context-menu ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

.context-menu li {
  padding: 8px 12px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.context-menu li:hover {
  background-color: #f0f0f0;
}

.context-menu hr {
  margin: 5px 0;
  border: 0;
  border-top: 1px solid #ccc;
}

.notify-windows {
  min-width: 15vw;
  max-width: 40vw;
  position: fixed;
  z-index: 9119;
  top: auto;
  right: 2vw;
  left: auto;
  bottom: 4vh;
  text-align: center;
}

.notify-windows div h3 {
  text-align: start;
}

.notify-window {
  margin: 5px 0;
  color: black;
  background: rgb(0 130 247 / 33%);
  border: rgb(0 130 247 / 70%) solid 3px;
  padding: 10px;
  border-radius: 15px;
}

.notify-Error {
  background: rgb(255 62 62 / 33%);
  border: rgb(5 0 0 / 77%) solid 3px;
}

.logo {
  font-size: 1.5rem;
  font-weight: bold;
  display: flex;
  gap: 1rem;
}

.nav-links {
  display: flex;
  gap: 24px;
}

.nav-links a {
  color: #ddd;
  text-decoration: none;
  transition: color 0.2s ease;
}

.nav-links a:hover {
  color: #ff9800;
}

.user-temp {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-temp img {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #444;
}

.user-temp span {
  font-weight: 500;
  color: #bbb;
}

.v-alert {
  margin-bottom: 1vh;
}

a {
  color: unset;
}

.header-list a {
  text-decoration: none;
}
</style>
