<template>
  <div v-if="!loaded" class="loading-container">
    <div class="loading-spinner"></div>
    <p>Loading profile...</p>
  </div>

  <v-container v-else class="py-6" fluid>
    <v-row justify="center">
      <v-col cols="12" md="8">
        <div class="relative">
          <v-img
            transition="fade-transition"
            eager
            :src="user?.avatar?.banner ?? '/default-banner.jpg'"
            class="mb-0 rounded-top-3 banner"
            height="240"
            cover
            aspect-ratio="16/9"
            @click="$refs.bannerInput.click()"
            style="cursor: pointer;"
          >
            <template v-slot:placeholder>
              <v-skeleton-loader type="image"></v-skeleton-loader>
            </template>
          </v-img>

          <!-- Аватар слева -->
          <div class="avatar-overlay-left" @click="$refs.avatarInput.click()">
            <v-avatar size="160" class="elevation-4 avatar-clickable">
              <v-img
                :src="user?.avatar?.path ?? '/placeholders/users/default.png'"
                class="rounded-full"
              >
                <template v-slot:placeholder>
                  <v-progress-circular indeterminate color="grey-lighten-4"></v-progress-circular>
                </template>
                <template v-slot:error>
                  <v-img src="/placeholders/users/default.png" class="rounded-full"></v-img>
                </template>
              </v-img>
              <div class="online-indicator" />
            </v-avatar>
          </div>

          <input v-if="user.id == useAuthStore().userData.id" ref="bannerInput" type="file" accept="image/*" class="d-none" @change="onBannerChange" />
          <input v-if="user.id == useAuthStore().userData.id" ref="avatarInput" type="file" accept="image/*" class="d-none" @change="onFileChange" />
        </div>

        <transition name="fade-slide">
          <v-card class="pa-6 rounded-bottom-3 card-body" elevation="4">
            <v-row>
              <!-- Основная информация -->
              <v-col cols="12" md="12">
                <v-row>
                  <v-col cols="12" md="6" sm="6">
                    <div class="d-flex infoOverlay">
                      <v-text-field v-if="isEditUserName" class="nameField backdrop-blur text-h4 font-weight-bold mb-2" v-model="user.name" style="margin-left: 175px"></v-text-field> <v-icon style="cursor: pointer" @click="saveUserName" v-if="isEditUserName" icon="mdi-check-circle"></v-icon>
                      <h2 v-else class="nameField backdrop-blur text-h4 font-weight-bold mb-2">{{ user.name }} <v-icon @click="isEditUserName = true" icon="mdi-pencil" size="20"></v-icon></h2>
                      <v-chip class="backdrop-blur roleField" :prepend-icon="user.role.icon">{{user.role.name}}</v-chip>
                    </div>
                    <p class="loginField text-caption text-grey">@{{ user.login }}</p>
                  </v-col>

                  <v-col cols="12" md="6" class="pa-3" variant="tonal" color="indigo" rounded="xl">
                    <v-card >
                      <v-slide-group
                        class="achievement-slide"
                        show-arrows
                      >
                        <v-slide-group-item
                          v-for="achievement in user.achievements"
                          :key="achievement.id"
                        >
                          <div class="achieveBlock" v-tooltip:bottom="achievement.description">
                            <v-icon size="x-large" :icon="achievement.icon">
                            </v-icon>
                            <p>{{achievement.name}}</p>
                          </div>
                        </v-slide-group-item>
                      </v-slide-group>
                    </v-card>

                  </v-col>
                </v-row>
                <v-divider class="my-6" />
                <v-row class="align-center mt-4" v-if="user.progress">
                  <v-col cols="12" md="6">
                    <p v-if="user.progress" class="d-flex flex-column justify-content-center align-items-center rank">
                      <strong> {{ user.rank.name }}</strong>
                      <span v-if="user.rank.desc" class="text-caption text-grey">{{ user.rank.desc }}</span>
                    </p>
                    <v-progress-linear
                      :indeterminate="isLoading"
                      :model-value="user.progress.current_xp"
                      color="deep-purple accent-4"
                      height="16"
                      rounded
                      :max="user.progress.max_xp"
                    >
                      <strong class="text-white ml-2">{{ user.progress.current_xp }}/{{ user.progress.max_xp }} ({{
                          user.progress.current_xp / (user.progress.max_xp * 0.01)
                        }}%)</strong>
                    </v-progress-linear>
                  </v-col>
                  <v-col cols="12" md="6">
                    <v-row class="d-flex justify-content-around">
                      <v-card class="pa-4" variant="tonal" color="indigo-darken-3" rounded="lg">
                        <v-row>
                          <v-col cols="6">
                            <div class="text-caption text-grey-lighten-1">Сообщений</div>
                            <div class="text-h6">{{ user.stats?.posts ?? 0 }}</div>
                          </v-col>
                          <v-col cols="6">
                            <div class="text-caption text-grey-lighten-1">Репутация</div>
                            <div class="text-h6">{{ user.stats?.likes ?? 0 }}</div>
                          </v-col>
                          <v-col cols="6">
                            <div class="text-caption text-grey-lighten-1">Боёв</div>
                            <div class="text-h6">{{ user.stats?.battles ?? 0 }}</div>
                          </v-col>
                          <v-col cols="6">
                            <div class="text-caption text-grey-lighten-1">Побед</div>
                            <div class="text-h6">{{ user.stats?.wins ?? 0 }}</div>
                          </v-col>
                        </v-row>
                      </v-card>

                    </v-row>
                  </v-col>
                  <v-divider class="my-6" />
                </v-row>
              </v-col>

            </v-row>
            <div>
              <h3 class="text-h6 mb-2">О себе</h3>
              <v-textarea v-if="isEditBio" v-model="user.bio"></v-textarea>
              <v-btn :loading="isLoading" v-if="isEditBio" @click="saveUserBio">Сохранить</v-btn>
              <div v-else @click="isEditBio = true" class="markdown-preview" v-html="md.render(user.bio || 'Пока тут ничего нет ._.')"></div>
            </div>
          </v-card>
        </transition>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useRoute } from 'vue-router'
import { useDevStore } from '@/stores/dev'
import markdownit from 'markdown-it'
import {registry} from "chart.js";
import UserNameEditor from "@/components/UserNameEditor.vue";
import {useNotificationsStore} from "@/stores/pushNotifications.js";

const md = markdownit()
const route = useRoute()
const authStore = useAuthStore()
const loaded = ref(false)
const user_id = ref()
const user = ref(useAuthStore().userData)
const isLoading = ref(false)
const isEditUserName = ref(false)
const isEditBio = ref(false)

const saveUserBio = async () => {
  isLoading.value = true
  try {
    const response = await fetch(`${useDevStore().host}/users/update/bio`,{
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authStore.token}`
      },
      body: JSON.stringify({
        user_id: user_id,
        bio: user.value.bio
      })
    })
    await response.json()
    await useAuthStore().updateUserInfo()
    await GetUserInfo()
  }
  catch (error) {
    console.log(error)
    await GetUserInfo()
    await useAuthStore().updateUserInfo()
    useNotificationsStore().addNotification('Error', "Произошла ошибка при изменении био")
  }
  isEditBio.value = false
  isLoading.value = false
}

const saveUserName = async () => {
  isLoading.value = true
  try {
    const response = await fetch(useDevStore().host + '/users/update/name',{
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authStore.token}`
      },
      body: JSON.stringify({
        id: user_id,
        name: user.value.name,
      })
    })
    await response.json()
    await useAuthStore().updateUserInfo();
    await GetUserInfo()
  }
  catch (error) {
    console.log(error)
    useNotificationsStore().addNotification('Error', 'Произошла ошибка при изменение имени')
    await useAuthStore().updateUserInfo();
    await GetUserInfo()
  }
  isEditUserName.value = false
  isLoading.value = false
}

const onBannerChange = async (event) => {
  isLoading.value = true
  const file = event.target.files[0]
  if (file) {
    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await fetch(useDevStore().host + '/BannerUpload', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${authStore.token}`,
        },
        body: formData,
      })

      if (!response.ok) throw new Error('Failed to upload file')
      const data = await response.json()
      user.value.avatar.path = data.path
    } catch (error) {
      console.error('Error uploading file:', error)
      useNotificationsStore().addNotification('Error', 'Произошла ошибка при загрузке файла, попробуйте другой файл')
    }
  }
  await useAuthStore().updateUserInfo()
  await GetUserInfo()
  isLoading.value = false
}

const onFileChange = async (event) => {
  isLoading.value = true
  const file = event.target.files[0]
  if (file) {
    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await fetch(useDevStore().host + '/AvatarUpload', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${authStore.token}`,
        },
        body: formData,
      })

      if (!response.ok) throw new Error('Failed to upload file')
      const data = await response.json()
      user.value.avatar.path = data.path
    } catch (error) {
      console.error('Error uploading file:', error)
      useNotificationsStore().addNotification('Error', 'Произошла ошибка при загрузке файла, попробуйте другой файл')
    }
  }
  await useAuthStore().updateUserInfo()
  await GetUserInfo()
  isLoading.value = false
}

const GetUserInfo = async () => {
  user_id.value = route.params.id || authStore.user_id
  try {
    const response = await fetch(`${useDevStore().host}/users/${user_id.value}`, {
      headers: {
        Authorization: `Bearer ${authStore.token}`,
      },
    })
    if (!response.ok) throw new Error('Failed to fetch user data')
    const data = await response.json()
    user.value = data.data
    loaded.value = true
  } catch (error) {
    console.error('Error fetching user data:', error)
    setTimeout(() => {
      loaded.value = true
      user.value = {
        name: 'Данные не загружены',
        bio: 'Данные не загружены',
        avatar: '',
      }
    }, 5000)
  }
}

onMounted(async () => {
  await GetUserInfo()
})
</script>

<style scoped>
.relative {
  position: relative;
}

.avatar-overlay-left {
  position: absolute;
  bottom: -25%;
  left: 24px;
  z-index: 10;
}

.avatar-clickable {
  background: rgba(33, 33, 33);
  cursor: pointer;
  border: 3px solid rgba(33, 33, 33);
  transition: transform 0.2s;
}
.avatar-clickable:hover {
  animation: shake 0.3s;
}

.online-indicator {
  position: absolute;
  bottom: 4px;
  right: 4px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background-color: #4caf50;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 200px;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #f3f3f3;
  border-top: 3px solid #3498db;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.markdown-preview {
  background: #1e1e1e;
  border: 1px solid #333;
  padding: 16px;
  border-radius: 8px;
  color: #ccc;
  white-space: pre-wrap;
  word-wrap: break-word;
}
.markdown-preview :deep(h1) {
  font-size: 1.5rem;
  border-bottom: 1px solid #444;
  margin-bottom: 0.5em;
}
.markdown-preview :deep(p) {
  margin-bottom: 1em;
}
.markdown-preview :deep(strong) {
  color: #fff;
}
.markdown-preview :deep(em) {
  color: #bbb;
}

.editorNameField{
  width: -webkit-fill-available;
  position: relative;
  margin-left: 164px;
  color: #fff;
  padding: 4px 8px;
  border-radius: 8px;
  transition: all 0.5s;

  i{
    transform: translateX(200%);
    position: absolute;
    transition: transform 0.2s;
    cursor: pointer;
  }
}



.nameField {
  position: relative;
  margin-left: 164px;
  color: #fff;
  padding: 4px 8px;
  border-radius: 8px;
  transition: all 0.5s;
}

.nameField i {
  transform: scale(0%) translateX(-50%);
  position: absolute;
  transition: transform 0.2s;
  cursor: pointer;
}

.nameField:hover i{
  position: static;
  transform: scale(100%);
}


.loginField {
  padding-left: 164px;
}

.roleField{
  position: relative;
  margin-left: 20px;
  margin-top: 8.5px;
  min-width: min-content;
}

.achieveBlock{
  display: flex;
  flex-direction: column;
  align-items: center;
  border-radius: 24px;
  padding: 2%;
}

.infoOverlay{
  position: relative;
  margin-top: -76px;
}

.card-body{
  overflow: visible;
}

.achievement-slide :deep(.v-slide-group__content) {
  justify-content: space-around;
}

.backdrop-blur{
  background-color: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(3px);
}

@keyframes shake {
  0% { transform: translateX(0); }
  25% { transform: translateX(-3px); }
  50% { transform: translateX(3px); }
  75% { transform: translateX(-2px); }
  100% { transform: translateX(0); }
}
</style>
