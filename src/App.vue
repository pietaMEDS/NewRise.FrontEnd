<script setup>
import { RouterLink, RouterView } from 'vue-router'
import { useAuthStore } from './stores/auth'
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { useContextAditionsActionsStore } from './stores/contextFunctions'
import { useNotificationsStore } from '@/stores/pushNotifications.js'
import { useDevStore } from '@/stores/dev.js'
import Pusher from 'pusher-js'
import { ClientJS } from 'clientjs'
import { useRoute } from 'vue-router'
import router from './router'
import FingerprintJS from '@fingerprintjs/fingerprintjs'

const isNoMoreTrust = ref(false)
const userData = ref(null)
const notifications = ref([])
const isDialogOpen = ref(false);
const trustedUserData = ref(null)
const client = new ClientJS()
const fpPromise = FingerprintJS.load()
const authStore = useAuthStore()
const contextActionsStore = useContextAditionsActionsStore()
const notificationsStore = useNotificationsStore()
const contextmenu = ref(false)
const socket = ref(null)
const channel = ref(null)
const userDropItems = ref([])
let connectNotifySocket = null
let startTime = Date.now();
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

watch(trustedUserData, (newValue) => {
  if (!isNoMoreTrust.value) {
    isDialogOpen.value = !!newValue;
  }
}, { immediate: true });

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

    if (data.status == 'ask_verify'){
      useAuthStore().setVerifyID(data.user_id)
    }
    else if (data.status == 'trusted_user') {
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

// document.addEventListener(
//   'contextmenu',
//   function (e) {
//     e.preventDefault()
//     const rect = document.body.getBoundingClientRect()
//     const x = Math.max(rect.left, Math.min(e.clientX, rect.right / 1.1))
//     const y = Math.min(e.clientY - rect.top, rect.bottom / 1.5 - rect.top)
//     contextMenuPosition.value = { x, y }
//     contextmenu.value = true
//   },
//   false,
// )
/************************
 * Открыть по готовности *
 ************************/
const closeContextMenu = () => {
  contextmenu.value = false
  contextActionsStore.clearDoubleAction()
}

const getUserInfo = async () => {
  const response = await fetch(`${useDevStore().host}/users/${useAuthStore().user_id}`, {
    headers: {
      Authorization: `Bearer ${authStore.token}`,
    },
  })
  const data = await response.json()
  userData.value = data.data
}

userDropItems.value = [
  {title: 'Profile'},
  {title: 'Joy?'},
  {title: 'Settings'},
]

onMounted(() => {
  document.addEventListener('click', closeContextMenu)
  if (!useDevStore().viewVersion){
    useDevStore().getVersionInfo()
  }
  if (useAuthStore().isAuthenticated()){
    useAuthStore().setIsAdmin()
    getUserInfo()
  }
})

onBeforeUnmount(() => {
  document.removeEventListener('click', closeContextMenu)
})

authStore.setFingerprints({ main: client.getFingerprint(), custom: client.getCustomFingerprint() })

socket.value = new Pusher('c99fad2f51f6408f6964', {
  cluster: 'eu',
  encrypted: true,
})

channel.value = socket.value.subscribe(`user-Notifier-${authStore.fingerprint}`)

channel.value.bind('notify', (data) => {
  notificationsStore.addNotification({ type: data.type, message: data.message })
})

socket.value.connection.bind('connected', () => {
  console.log(`Notifier connected`)
})

socket.value.connection.bind('disconnected', () => {
  console.log(`Notifier disconnected`)
})

socket.value.connection.bind('error', (error) => {
  console.error('Notifier connection error:', error)
})

window.addEventListener('offline', () =>
  useNotificationsStore().addNotification({
    type: 'Error',
    message: 'No internet connection. Please check your connection and try again.',
  }),
)
</script>

<template>
  <v-app>
  <head>
    meta
  </head>
  <div id="wip">WIP | Version: {{ useDevStore().viewVersion }}</div>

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
            <v-list>
              <v-list-item
                v-for="(item, index) in userDropItems"
                :key="index"
                :value="index"
              >
                <v-list-item-title>{{ item.title }}</v-list-item-title>
              </v-list-item>
            </v-list>
          </v-menu>
          <span class="mr-2">{{ userData?.name || 'Гость' }}</span>
          <v-avatar size="40">
            <v-img
              class="mx-auto"
              height="300"
              max-width="500"
              :src="userData?.avatar?.path ?? '/src/assets/users/default.png'"
            >
              <template v-slot:placeholder>
                <div class="d-flex align-center justify-center fill-height">
                  <v-progress-circular
                    color="grey-lighten-4"
                    indeterminate
                  ></v-progress-circular>
                </div>
              </template>
              <template v-slot:error>
                <v-img class="mx-auto" src="/src/assets/users/default.png"></v-img>
              </template>
            </v-img>
          </v-avatar>
          <v-icon icon="mdi-menu-down"></v-icon>
        </div>
        <RouterLink v-else :to="{ name: 'login' }">
          <v-btn variant="outlined" color="white">Войти</v-btn>
        </RouterLink>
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
              :src="trustedUserData.avatar?.path ?? '/src/assets/users/default.png'"
            >
              <template v-slot:placeholder>
                <div class="d-flex align-center justify-center fill-height">
                  <v-progress-circular
                    color="grey-lighten-4"
                    indeterminate
                  ></v-progress-circular>
                </div>
              </template>
              <template v-slot:error>
                <v-img class="mx-auto" src="/src/assets/users/default.png"></v-img>
              </template>
            </v-img>
          </v-avatar>
        </template>
      </v-card>
      <hr>
      <div class="d-flex align-center justify-space-between">
      <v-btn
      color="error"
      @click="isNoMoreTrust = true; isDialogOpen = false">
        Больше не предлагать
      </v-btn>
        <v-btn
          color="primary"
        >
          Войти
        </v-btn>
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
  </v-app>
</template>

<style>
body {
  background-color: #121212;
  color: #e0e0e0;
}

body {
  min-height: 100vh;
  position: relative;
  display: flex;
  flex-direction: column;
  margin: 0;
  font-family: 'Roboto', sans-serif;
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
</style>
