<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useDevStore } from '@/stores/dev'
import { useNotificationsStore } from '@/stores/pushNotifications.js'

const devStore = useDevStore()
const notificationStore = useNotificationsStore()
const loginErr = ref([])
const emailErr = ref([])
const passwordErr = ref([])
const retryPasswordErr = ref([])
const termErr = ref([])

const login = ref('')
const email = ref('')
const password = ref('')
const retryPassword = ref('')
const terms = ref(false)

const isLoading = ref(false)
const isInputLoading = ref(false)

const router = useRouter()
const authStore = useAuthStore()

const loginRule = [
  value => !!value || 'Логин обязателен',
  value => (value && value.length >= 3) || 'Минимум 3 символа',
]
const emailRule = [
    value => !!value || "Email обязателен",
    value => {
      const pattern = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
      return pattern.test(value) || 'Введите корректный email адрес'
    },
]
const passwordRule = [
    value => !!value || "Пароль обязателен",
    value => (value && value.length >= 6) || 'Минимум 6 символа',
]
const retryRule = [
    value => !!value || "Обязательное поле",
    value => value == password.value || "Пароли не совпадают"
]
const termRule = [
  value => value || 'Необходимо принять условия использования',
]

const validateForm = () => {
  let isValid = true

  loginErr.value = []
  emailErr.value = []
  passwordErr.value = []
  retryPasswordErr.value = []
  termErr.value = []

  if (!login.value.trim()) {
    loginErr.value.push('Логин обязателен')
    isValid = false
  }

  if (login.value.length < 3) {
    loginErr.value.push('Логин обязателен')
    isValid = false
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email.value)) {
    emailErr.value.push('Введите корректный email адрес')
    isValid = false
  }

  if (password.value.length < 6) {
    passwordErr.value.push('Пароль обязателен')
    isValid = false
  }

  if (password.value !== retryPassword.value) {
    retryPasswordErr.value.push('Пароли не совпадают')
    isValid = false
  }

  if (!terms.value) {
    termErr.value.push('Необходимо принять условия использования')
    isValid = false
  }

  return isValid
}

const handleSubmit = async (e) => {
  e.preventDefault()

  if (!validateForm()) {
    isInputLoading.value = true
    setTimeout( () => {
      isInputLoading.value = false
      loginErr.value = []
      emailErr.value = []
      passwordErr.value = []
      retryPasswordErr.value = []
    }, 5000)
  }

  if (!validateForm()) return

  isLoading.value = true

  try {
    const response = await fetch(devStore.host + '/users/create', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        login: login.value,
        email: email.value,
        password: password.value,
        password_confirmation: retryPassword.value,
      }),
    })

    if (!response.ok) {
      const error = await response.json()
      console.log(error)
      if (error.errors) {
        loginErr.value = error.errors.login || ''
        emailErr.value = error.errors.email || ''
        passwordErr.value = error.errors.password || ''
      }
    } else {
      const data = await response.json()
      authStore.setToken(data.token, data.user.id)
      router.push('/profile')
    }
  } catch (err) {
    console.error('Registration failed:', err)
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <v-parallax src="/src/assets/authback.gif" class="full-height">
    <v-container class="d-flex align-center justify-center">
      <v-card class="pa-6" elevation="10">
        <v-card-title class="text-h5 text-center">Регистрация</v-card-title>
        <v-card-text>
          <v-form @submit.prevent="handleSubmit">
            <v-text-field
              v-model="login"
              label="Логин / Имя"
              type="text"
              required
              :rules="loginRule"
              variant="outlined"
              hint="Это имя будет видно всем пользователям"
              :error-messages="loginErr"
              :loading="isInputLoading && loginErr.length > 0"
            ></v-text-field>

            <v-text-field
              v-model="email"
              label="Email адрес"
              type="email"
              required
              :rules="emailRule"
              variant="outlined"
              placeholder="johndoe@example.com"
              hint="Ведите действительный аддрес электроной почты"
              :error-messages="emailErr"
              :loading="isInputLoading && emailErr.length > 0"
            ></v-text-field>

            <v-text-field
              v-model="password"
              label="Пароль"
              type="password"
              required
              :rules="passwordRule"
              variant="outlined"
              hint="Придумайте пароль, минимум 6 символов"
              :error-messages="passwordErr"
              :loading="isInputLoading && passwordErr.length > 0"
            ></v-text-field>

            <v-text-field
              v-model="retryPassword"
              label="Повторите пароль"
              type="password"
              required
              :rules="retryRule"
              variant="outlined"
              hint="Повторите пароль"
              :error-messages="retryPasswordErr"
              :loading="isInputLoading && retryPasswordErr.length > 0"
            ></v-text-field>

            <v-checkbox v-model="terms" :rules="termRule" color="primary" :loading="isInputLoading && termErr.length > 0">
              <template v-slot:label>
                <div>
                  Я соглашаюсь с
                  <v-tooltip location="bottom">
                    <template v-slot:activator="{ props }">
                      <a
                        href="/404"
                        target="_blank"
                        v-bind="props"
                        @click.stop
                      >
                        Условиями использования
                      </a>
                    </template>
                    Открыть в новом окне
                  </v-tooltip>
                </div>
              </template>
            </v-checkbox>

            <v-btn
              type="submit"
              color="primary"
              block
              size="large"
              rounded="xs"
              :loading="isLoading"
            >Зарегестрироватся</v-btn>
          </v-form>
        </v-card-text>
      </v-card>
    </v-container>
  </v-parallax>

</template>

<style scoped>
.full-height {
  height: 100vh;
}

:deep(.v-container) {
  height: 100%;
}

:deep(.v-card){
  width: 40vw;
  height: fit-content;
  backdrop-filter: blur(8px);
  background-color: rgba(255, 255, 255, 0.1);
  box-shadow: 0 0 20px rgba(0, 0, 0, 0.2);
  border-radius: 15px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

:deep(.v-input){
  margin-bottom: 2vh;
}
</style>
