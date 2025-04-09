<template>
  <div class="forum-themes">
    <h1 class="title">Темы форума</h1>

    <div v-if="!loaded" class="loading">
      <div class="loading-spinner"></div>
    </div>

    <div v-else class="themes-container">
      <div class="section" v-for="theme in themes" :key="theme.id">
        <div class="section-title">{{ theme.name }}</div>
        <div class="section-subtitle">{{ theme.desc }}</div>
        <div class="pag">
          <v-pagination
            @click="fetchForumPage(theme)"
            v-model="themeInfo[theme.id].current_page"
            :length="themeInfo[theme.id].last_page"
          ></v-pagination>
          <div class="pag-sort">
            <v-btn-toggle
              v-model="themeInfo[theme.id].orderBy"
              divided
              @click="fetchForumPage(theme)"
            >
              <v-btn value="views">views</v-btn>
              <v-btn value="posts_count">posts</v-btn>
              <v-btn value="created_at">Date</v-btn>
            </v-btn-toggle>

            <v-btn-toggle v-model="themeInfo[theme.id].sort" divided @click="fetchForumPage(theme)">
              <v-btn value="desc">desc</v-btn>
              <v-btn value="asc">asc</v-btn>
            </v-btn-toggle>
          </div>
        </div>
        <table>
          <tr
            class="forum-tr"
            v-for="forum in forums[theme.id]"
            :key="forum.id"
            @click="navigateToTheme(forum.id)"
          >
            <td class="forum-meta">
              <v-avatar size="60" class="avatar">
                <v-img
                  class="mx-auto"
                  height="300"
                  max-width="500"
                  :src="forum.creator.avatar?.path ?? '/src/assets/users/default.png'"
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
              <span class="forum-name">{{ forum.name }}</span>
              <span class="meta"
                >{{ forum.creator.name }} • {{ formatDate(forum.created_at) }}</span
              >
            </td>
            <td class="forum-stat">
              <span class="forum-posts-counter">Ответы: {{ forum.posts_count }}</span>
              <br />
              <span class="forum-view-counter">Просмотры: {{ forum.views }}</span>
            </td>
            <td class="forum-action">
              <span><i class="bi bi-gear"></i></span>
            </td>
          </tr>
        </table>
      </div>
    </div>

    <div v-if="loaded && themes.length === 0" class="no-themes">
      <p>Пока нет созданных тем</p>
    </div>

    <button v-if="loaded && isAdmin" class="create-theme-btn" @click="showCreateThemeModal">
      <i class="fas fa-plus"></i> Создать тему
    </button>
  </div>
</template>

<script setup>
import { useDevStore } from '@/stores/dev'
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const loaded = ref(false)
const themes = ref([])
const forums = ref([])
const isAdmin = ref(false) // TODO: Implement admin check from auth store
const refreshInterval = ref(null)
const themeInfo = ref([])

const formatDate = (date) => {
  return new Date(date).toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const navigateToTheme = (chatID) => {
  router.push(`/forum/chat/${chatID}`)
}

const showCreateThemeModal = () => {
  // TODO: Implement theme creation modal
  console.log('Show create theme modal')
}

const fetchThemes = async () => {
  try {
    const response = await fetch(useDevStore().host + '/themes')
    const data = await response.json()
    themes.value = data.data
    loaded.value = true
  } catch (error) {
    console.error('Не удалось загрузить темы:', error)
    themes.value = [
      {
        id: null,
        name: 'Не удалось загрузить темы',
        desc: 'Произошла ошибка при загрузке тем. Пожалуйста, попробуйте позже.',
        postsCount: '-',
        created_at: new Date(),
      },
    ]
    loaded.value = true
  }
}

const fetchForumPage = async (theme) => {
  const response = await fetch(
    `${useDevStore().host}/forums/${theme.id}?page=${themeInfo.value[theme.id].current_page}&orderBy=${themeInfo.value[theme.id].orderBy}&sort=${themeInfo.value[theme.id].sort}`,
  )
  const data = await response.json()
  forums.value[theme.id] = data.data
}

const fetchFirstForums = async () => {
  for (const theme of themes.value) {
    themeInfo.value[theme.id] = { current_page: 1, last_page: 1, orderBy: 'views', sort: 'desc' }
    const response = await fetch(
      `${useDevStore().host}/forums/${theme.id}?orderBy=${themeInfo.value[theme.id].orderBy}&sort=${themeInfo.value[theme.id].sort}`,
    )
    const data = await response.json()
    themeInfo.value[theme.id].last_page = data.meta.last_page
    forums.value[theme.id] = data.data
  }
}

onMounted(async () => {
  themes.value = [
    {
      id: null,
      name: 'Загрузка...',
      desc: 'Загрузка...',
      postsCount: '-',
      created_at: new Date(),
    },
  ]

  await fetchThemes()
  await fetchFirstForums()
})

onUnmounted(() => {
  if (refreshInterval.value) {
    clearInterval(refreshInterval.value)
  }
})
</script>

<style scoped>
.forum-themes {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
  position: relative;
  min-height: 400px;
}

.title {
  margin-bottom: 30px;
  color: #333;
  font-size: 2.5em;
  text-align: center;
}

.loading {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 300px;
}

.loading-spinner {
  width: 50px;
  height: 50px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #3498db;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.create-theme-btn {
  position: fixed;
  bottom: 30px;
  right: 30px;
  padding: 15px 30px;
  background-color: #3498db;
  color: white;
  border: none;
  border-radius: 25px;
  font-size: 1.1em;
  cursor: pointer;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.create-theme-btn:hover {
  background-color: #2980b9;
  transform: translateY(-2px);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15);
}

.no-themes {
  text-align: center;
  padding: 40px;
  color: #666;
  font-size: 1.2em;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.section {
  background-color: #333;
  border-radius: 8px;
  padding: 10px;
  margin: 20px;
}
.section-title {
  font-size: 16px;
  font-weight: bold;
  color: white;
}
.section-subtitle {
  font-size: 12px;
  color: gray;
  margin-bottom: 10px;
}
table {
  width: 100%;
  border-collapse: collapse;
  background-color: #444;
  border-radius: 6px;
  overflow: hidden;
}
th,
td {
  padding: 10px;
  text-align: left;
  border-bottom: 1px solid #555;
}
th {
  background-color: #555;
  color: #ddd;
}
.meta {
  font-size: 12px;
  color: #aaa;
}

.forum-meta {
  display: grid;
  grid-template-areas:
    'avatar name'
    'avatar meta';
  grid-template-columns: auto 1fr;
  gap: 4px;
  align-items: center;
}

.avatar {
  grid-area: avatar;
  border-radius: 50%;
  background-color: gray;
  max-width: 4vw;
}

.forum-name {
  grid-area: name;
  font-weight: bold;
  color: #ddd;
}

.meta {
  grid-area: meta;
  font-size: 12px;
  color: #aaa;
}

.forum-action span {
  padding: 3px;
  display: flex;
  align-items: center;
  justify-content: center;
  align-content: center;
  flex-wrap: nowrap;
  font-size: larger;
}

.pag-sort {
  display: flex;
  justify-content: center;
}
</style>
