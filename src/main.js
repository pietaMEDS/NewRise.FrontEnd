import './assets/main.css'
import 'bootstrap/dist/css/bootstrap.css'
import 'bootstrap-icons/font/bootstrap-icons.css'
import '@mdi/font/css/materialdesignicons.css'

import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import * as labs from 'vuetify/labs/components'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'

const app = createApp(App)

const vuetify = createVuetify({
  themes: {
    defaultTheme: 'dark',
    dark: {
      dark: true,
      colors: {
        background: '#121212',
        surface: '#1e1e1e',
        primary: '#90caf9',
        secondary: '#03dac6',
        error: '#cf6679',
      },
    },
    light: {
      dark: false,
      colors: {
        background: '#ffffff',
        surface: '#f5f5f5',
        primary: '#1976d2',
        secondary: '#03dac6',
        error: '#b00020',
      },
    },
  },
  components: {
    ...components,
    ...labs,
  },
  directives,
})

app.use(createPinia())
app.use(router)
app.use(vuetify)

app.mount('#app')
