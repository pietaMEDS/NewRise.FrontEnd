<template>
  <v-parallax src="/src/assets/authback.gif" class="full-height">
    <v-container class="d-flex align-center justify-center">
      <v-card class="pa-6" elevation="10">
        <v-card-title class="text-h5 text-center">Войти</v-card-title>
        <v-card-text>
          <v-form @submit.prevent="handleLogin">
            <v-text-field
              v-model="email"
              label="Email адрес"
              type="email"
              required
              variant="outlined"
              placeholder="johndoe@example.com"
              :error-messages="emailErr"
            ></v-text-field>

            <v-text-field
              v-model="password"
              label="Пароль"
              type="password"
              required
              variant="outlined"
              :error-messages="passwordErr"
            ></v-text-field>

            <v-btn
              type="submit"
              color="primary"
              block
              :loading="isLoading"
            >Войти</v-btn>
          </v-form>
          <RouterLink :to="{ name: 'registration'}">Нет аккаунта?</RouterLink>
          <v-card
            append-icon="mdi-arrow-right"
            v-if="verifyData"
            class="mx-auto login-variant"
            max-width="440"
            subtitle="Возможно это вы?"
            :title="`Войти как ${verifyData.name}?`"
          >
            <template v-slot:prepend>
              <v-avatar size="50">
                <v-img
                  class="mx-auto"
                  height="300"
                  max-width="500"
                  :src="verifyData.avatar?.path ?? '/src/assets/users/default.png'"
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
        </v-card-text>
      </v-card>
    </v-container>
  </v-parallax>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useDevStore } from '@/stores/dev'
import { useNotificationsStore } from '@/stores/pushNotifications.js'

const email = ref('')
const password = ref('')
const emailErr = ref('')
const passwordErr = ref('')
const isLoading = ref(false)
const mainerr = ref('')
const verifyID = ref(null)
const verifyData = ref(null)

const router = useRouter()
const authStore = useAuthStore()

if (useAuthStore().ask_verify){
  verifyID.value = useAuthStore().ask_verify

  getUserInfo()

  async function getUserInfo(){
    const response = await fetch(`${useDevStore().host}/users/${useAuthStore().ask_verify}`, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    })

    let data = await response.json()
    verifyData.value = data.data
  }
}

const validateForm = () => {
  let isValid = true
  emailErr.value = ''
  passwordErr.value = ''

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email.value)) {
    emailErr.value = 'Введите действительный адрес электронной почты'
    isValid = false
  }

  if (password.value.length < 6) {
    passwordErr.value = 'Пароль должен быть длиннее 6 символов'
    isValid = false
  }

  return isValid
}

const handleLogin = async () => {
  if (!validateForm()) return

  isLoading.value = true
  try {
    const response = await fetch(`${useDevStore().host}/users/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        email: email.value,
        password: password.value,
      }),
    })

    if (response.status == 401) {
      const error = await response.json()
      passwordErr.value = 'Неверные данные'
    } else {
      const data = await response.json()
      authStore.setToken(data.token, data.user.id)
      authStore.setIsAdmin()
      router.push('/forum')
    }
  } catch (error) {
    useNotificationsStore().addNotification({type: 'Error', message: 'Произошла ошибка попробуйте в следующий раз'})
    mainerr.value.err = 'Произошла ошибка попробуйте в следующий раз'
    console.error('Login error:', error)
  } finally {
    isLoading.value = false
  }
}
</script>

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

.login-variant {
  cursor: pointer;
  margin-top: 3vh;
  transition: transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out;
}

.login-variant:hover {
  transform: translateY(-5px);
  box-shadow: 0px 8px 16px rgba(0, 0, 0, 0.2);
}
</style>
