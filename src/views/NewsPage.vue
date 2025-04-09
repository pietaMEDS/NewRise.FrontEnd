<script setup>
import { useContextAditionsActionsStore } from '@/stores/contextFunctions'
import { onMounted, onUnmounted, ref } from 'vue'
import { useAuthStore } from '@/stores/auth.js'
import { useDevStore } from '@/stores/dev.js'
import router from '@/router/index.js'

const contextActionsStore = useContextAditionsActionsStore()
const authStore = useAuthStore()
const news = ref([])
const pinnedNews = ref([])
const newsPerPage = ref(5)
const newsPage = ref(1)
const newsPageCount = ref(1)
const pageActions = [
  // {
  //   name: 'Additional function',
  //   action: async function () {
  //     console.log('Ha Ha Easy')
  //   },
  // },
]

const fetchNews = async () => {
  try {
    const response = await fetch(`${useDevStore().host}/news?per_page=${newsPerPage.value}&page=${newsPage.value}`)
    const data = await response.json()
    news.value = data.data
  } catch (error) {
    console.error('Ошибка загрузки новостей:', error)
  }
}

const fetchPinnedNews = async () => {
  try {
    const response = await fetch(`${useDevStore().host}/newsPinned`)
    const data = await response.json()
    pinnedNews.value = data.data
  } catch (error) {
    console.error('Ошибка загрузки закрепленных новостей:', error)
  }
}

onUnmounted(() => {
  contextActionsStore.setAction(null)
})

onMounted(() => {
  fetchNews()
  fetchPinnedNews()
})
</script>

<template>
  <div class="dashboard">
    <div class="dashboard-menu">
      <div @click="router.push('/profile')">
        <span>Профиль</span>
        <div class="profile-name"></div>
      </div>
      <div @click="router.push('/forum')" class="forum-main">
        <span>Форум</span>
      </div>
      <div class="IDFK">404:No block found</div>
      <div class="server-info">
        <div class="server-status"></div>
        <div class="server-map">map</div>
        <div class="server-online">online</div>
      </div>
      <div
        class="event-info"
      >
        <div class="event-name">Name</div>
        <div class="event-waiting" style="align-self: end">waiting</div>
        <div class="event-time" style="align-self: end">time</div>
      </div>
    </div>
  </div>

  <h1>Новости проекта</h1>

  <div class="news-block">
    <ul class="pinned" v-for="item in pinnedNews" :key="item.id">
      <li>
        <div class="news-post">
          <div class="name-line">
            <img
              :src="`/icons/${item.type}-icon.svg`"
              :alt="`${item.type} image`"
              style="max-width: 3vw; max-height: 6vh"
            />
            <h3>{{ item.name }}</h3>
          </div>
          <div class="description">
            <span>{{ item.text }}</span>
            <div class="reactions" v-if="item.reactions">Reactions</div>
            <hr v-if="item.last_message" />
            <div v-if="item.last_message" class="forum-last-message">
              <div class="user-name-inline">
                <img
                  src="https://avatars.mds.yandex.net/i?id=a0e9d5263b0a46fe50a8599828d7bda0_l-4076029-images-thumbs&n=13"
                  alt="#user_login"
                />
                <span>Name</span>
              </div>
              <div>
                <span> Text... </span>
              </div>
            </div>
          </div>
        </div>
        <div class="news-action" v-if="useAuthStore().isAdmin">
          <div class="news-context">
            <ul>
              <li>
                <button><i class="bi bi-pin"></i></button>
              </li>
              <li>
                <button><i class="bi bi-wrench"></i></button>
              </li>
              <li>
                <button><i class="bi bi-pencil"></i></button>
              </li>
            </ul>
          </div>
        </div>
      </li>
    </ul>

    <div v-if="pinnedNews.length > 0" class="news-separator"></div>

    <ul class="common-news">
      <li v-for="item in news" :key="item.id">
        <div class="news-post">
          <div class="name-line">
            <img
              :src="`/icons/${item.type}-icon.svg`"
              :alt="`${item.type} image`"
              style="max-width: 3vw; max-height: 6vh"
            />
            <h3>{{ item.name }}</h3>
          </div>
          <div class="description">
            <span>{{ item.text }}</span>
            <div v-if="item.reactions" class="reactions">Reactions</div>
            <hr />
            <div v-if="item.last_message" class="forum-last-message">
              <div class="user-name-inline">
                <img
                  src="https://avatars.mds.yandex.net/i?id=a0e9d5263b0a46fe50a8599828d7bda0_l-4076029-images-thumbs&n=13"
                  alt="#user_login"
                />
                <span>Name</span>
              </div>
              <div>
                <span> Text... </span>
              </div>
            </div>
          </div>
        </div>
        <div class="news-action" v-if="useAuthStore().isAdmin">
          <div class="news-context">
            <ul>
              <li>
                <button><i class="bi bi-pin"></i></button>
              </li>
              <li>
                <button><i class="bi bi-wrench"></i></button>
              </li>
              <li>
                <button><i class="bi bi-pencil"></i></button>
              </li>
            </ul>
          </div>
        </div>
      </li>
    </ul>
    <v-pagination
      @click="fetchNews"
      v-model="newsPage"
      :length="newsPageCount"
    ></v-pagination>
  </div>
</template>

<style scoped>
/* Общие стили для тёмной темы */

h1 {
  color: #e0e0e0;
}

.dashboard {
  width: 60vw;
}

.dashboard-menu {
  margin-top: 5vh;
  margin-right: 6vw;
  margin-left: 6vw;
  height: auto;
  display: grid;
  grid-template-columns: 1fr 1fr 1.2fr;
  gap: 20px;
  padding: 20px;
  background-color: #1e1e1e;
  border-radius: 10px;
  font-family: Arial, sans-serif;
  color: #e0e0e0;
}

.dashboard-menu > div {
  background-color: #2b2b2b;
  border-radius: 8px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
  text-align: center;
  font-size: 16px;
  color: #e0e0e0;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}

.dashboard-menu div {
  color: #ff9158;
  -webkit-text-stroke: 1px solid black
}

.dashboard-menu > div:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.3);
}

.dashboard-menu > div:nth-child(1) {
  /* profile block */
  background-image: url('http://localhost:5173/profile-dark.svg');
  background-position: center;
  background-size: cover;
  display: flex;
  justify-content: end;
  align-items: flex-end;
  padding-right: 5%;
  padding-bottom: 5%;
}

.dashboard-menu > div:nth-child(2) {
  /* Forum block */
  background-image: url('http://localhost:5173/forum-dark.svg');
  background-position: center;
  background-size: cover;
}

.dashboard-menu > div:nth-child(3) {
  /* IDFK block */
  background-image: url('http://localhost:5173/IDFK-dark.svg');
  background-position: center;
  background-size: cover;
}

.dashboard-menu > div:nth-child(4) {
  /* Server-information block */
  background-image: url('http://localhost:5173/server-dark.svg');
  background-position: center;
  background-size: cover;
  display: flex;
  justify-content: space-around;
}

.dashboard-menu > div:nth-child(5) {
  /* Events block */
  background-image: url('http://localhost:5173/event-dark.svg');
  background-position: center;
  background-size: cover;
  min-height: 25vh;
  grid-area: 1 / 3 / 3;
  display: flex;
  justify-content: space-around;
}

.pinned li {
  display: flex;
}

.name-line {
  display: inline-flex;
}

.user-name-inline {
  display: inline-flex;
}

.news-action {
  border-left: 1px solid #444;
}

.news-context {
}

.pinned,
.common-news {
  list-style: none;
  padding: 0;
  margin: 0;
}

.pinned li,
.common-news li {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  background-color: #2b2b2b;
  border-radius: 8px;
  margin-bottom: 12px;
  padding: 16px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
  color: #ddd;
}

.news-post {
  flex: 1;
  padding-right: 16px;
}

.name-line {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.name-line img {
  max-width: 3vw;
  max-height: 6vh;
}

.name-line h3 {
  font-size: 1.1rem;
  margin: 0;
  color: #ddd;
}

.description {
  background-color: #333;
  padding: 12px;
  border-radius: 8px;
}

.description span {
  display: block;
  margin-bottom: 8px;
  color: #bbb;
}

.reactions {
  margin-bottom: 8px;
  color: #777;
}

.description hr {
  border: none;
  border-top: 1px solid #444;
  margin: 8px 0;
}

.forum-last-message {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-name-inline {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.user-name-inline img {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  object-fit: cover;
}

.user-name-inline span {
  font-weight: 500;
  color: #bbb;
}

.forum-last-message > div span {
  color: #999;
  font-size: 0.95rem;
}

.news-action {
  display: block;
  overflow: hidden;
  width: 0;
  max-width: 6rem;
  border-left: 1px solid #444;
  padding-left: 16px;
  transform: translateX(-10px);
  opacity: 0;
  transition:
    opacity 0.3s ease,
    transform 0.3s ease,
    width 1s ease;
}

.news-context ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.news-context li {
  margin-bottom: 8px;
}

.news-context button {
  background-color: #444;
  border: none;
  padding: 8px 12px;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.2s;
  color: #ddd;
}

.news-context button:hover {
  background-color: #555;
}

.news-block > ul li:hover > .news-action {
  width: 100%;
  display: block;
  opacity: 1;
  transform: translateX(0);
}

.news-block > ul li {
  position: relative;
}

h1 {
  color: #e0e0e0;
  margin: 40px 0 24px 0;
}

.pinned {
  border: 3px solid #ff9800;
  border-radius: 10px;
  padding: 20px;
  background-color: #292929;
  box-shadow: 0 0 15px rgba(255, 152, 0, 0.4);
}

.news-separator {
  margin: 24px 0;
  border-top: 1px solid #555;
  opacity: 0.6;
}
</style>
