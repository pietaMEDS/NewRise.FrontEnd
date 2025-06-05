<script setup>
import { useContextAditionsActionsStore } from '@/stores/contextFunctions'
import { onMounted, onUnmounted, ref } from 'vue'
import { useAuthStore } from '@/stores/auth.js'
import { useDevStore } from '@/stores/dev.js'
import router from '@/router/index.js'
import markdownit from 'markdown-it'
import { full as emoji } from 'markdown-it-emoji'
import markdown_it_checkbox from 'markdown-it-task-checkbox'
import {useNotificationsStore} from "@/stores/pushNotifications.js";
import MarkdownEditor from "@/components/MarkdownEditor.vue";

const expandedNews = ref({})
const expandedForum = ref({})
const contextActionsStore = useContextAditionsActionsStore()
const authStore = useAuthStore()
const news = ref([])
const pinnedNews = ref([])
const newsPerPage = ref(5)
const newsPage = ref(1)
const newsPageCount = ref(1)
const isLoading = ref(false)
const isCommonNewsLoaded = ref(false)
const isPinnedNewsLoaded = ref(false)
const editNewsText = ref()
const editPinnedNewsDialog = ref(null)
const md = markdownit({
  html: false,
  linkify: true,
  typographer: true,
})
  .use(emoji /* , options */)
  .use(markdown_it_checkbox)

const pageActions = [
  // {
  //   name: 'Additional function',
  //   action: async function () {
  //     console.log('Ha Ha Easy')
  //   },
  // },
]

const typeItems = [
  { name: 'Предупреждение', icon: '/icons/warnicon.svg' },
  { name: 'warn', icon: '/' },
]

const fetchAllNews = async () => {
  isLoading.value = true
  await fetchNews()
  await fetchPinnedNews()
  editPinnedNewsDialog.value = null
  editNewsText.value = null
  isLoading.value = false
}

const fetchNews = async () => {
  try {
    const response = await fetch(
      `${useDevStore().host}/news?per_page=${newsPerPage.value}&page=${newsPage.value}`,
    )
    const data = await response.json()
    news.value = data.data
    isCommonNewsLoaded.value = true
  } catch (error) {
    console.error('Ошибка загрузки новостей:', error)
  }
}

const fetchPinnedNews = async () => {
  try {
    const response = await fetch(`${useDevStore().host}/newsPinned`)
    const data = await response.json()
    pinnedNews.value = data.data
    isPinnedNewsLoaded.value = true
  } catch (error) {
    console.error('Ошибка загрузки закрепленных новостей:', error)
  }
}

async function pinNews(id) {
  console.log(id)
  try {
    const response = await fetch(`${useDevStore().host}/news/${id}/pin`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authStore.token}`,
      }
    })

    await response.json()
    useNotificationsStore().addNotification('Success', 'Статус закрепления изменён')
    await fetchNews()
    await fetchPinnedNews()
  } catch (error) {
    console.error('Ошибка при закреплении новости', error)
    useNotificationsStore().addNotification('Error', 'Ошибка изменения статуса закрепления')
  }
}

function editNews(item) {
  editNewsText.value = item
}

function openNewsSettings(item){
  editPinnedNewsDialog.value = item
  editPinnedNewsDialog.value.settingsDialog = true
}

function goToDiscussion(id) {
  router.push(`/forum/chat/${id}`)
}
function toggleNews(id) {
  expandedNews.value[id] = !expandedNews.value[id]
}
function toggleForum(id) {
  expandedForum.value[id] = !expandedForum.value[id]
}

const saveNewsSettings = async () => {
  isLoading.value = true
  try {
    const response = await fetch(`${useDevStore().host}/news/settings`,{
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authStore.token}`,
      },
      body: JSON.stringify({
        'id': editPinnedNewsDialog.value.id,
        'name': editPinnedNewsDialog.value.name,
        'image': editPinnedNewsDialog.value.image,
      })
    })
    await response.json()
    editPinnedNewsDialog.value = null
    useNotificationsStore().addNotification('success', 'Новость изменена')
    await fetchNews()
    await fetchPinnedNews()
  }
  catch (error) {
    console.log(error)
    useNotificationsStore().addNotification('Error', 'Произошла ошибка при изменение новости')
  }
  isLoading.value = false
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
  <div class="NewsPageComponent">


  <div class="dashboard">
    <div class="dashboard-menu">
      <div
        class="profile-block"
        @click="
          useAuthStore().isAuthenticated()
            ? router.push({ name: 'profile', params: { id: useAuthStore().user_id } })
            : router.push({ name: 'login' })
        "
      >
        <span>Профиль</span>
        <div class="profile-name"></div>
      </div>
      <div @click="router.push('/forum')" class="forum-main forum-block">
        <span>Форум</span>
      </div>
      <div class="IDFK market-block">Маркет</div>
      <div class="server-info server-block">
        <div class="server-status"></div>
        <div class="server-map">map</div>
        <div class="server-online">online</div>
      </div>
      <div class="event-info event-block">
        <div class="event-name">Name</div>
        <div class="event-waiting" style="align-self: end">waiting</div>
        <div class="event-time" style="align-self: end">time</div>
      </div>
    </div>
  </div>

  <div class="d-flex" style="align-items: baseline; padding-left: 6vw">
    <h1>Новости проекта</h1>
    <RouterLink :to="{ name: 'newsCreator' }" v-if="useAuthStore().isAdmin">
      <v-btn style="margin-left: 1vw">+ add news</v-btn>
    </RouterLink>
  </div>

    <template v-if="!isCommonNewsLoaded && !isPinnedNewsLoaded">
      <div class="d-flex align-center justify-center fill-height">
        <v-progress-circular
          color="blue-lighten-1"
          indeterminate
          :size="92"
          :width="8"
        ></v-progress-circular>
      </div>
    </template>

  <div  class="news-block">
    <ul v-if="isPinnedNewsLoaded && pinnedNews.length>0" class="pinned" >
      <li v-for="item in pinnedNews" :key="item.id">
        <div class="news-post fill-content">
          <div class="name-line">
            <img
              :src="item.image"
              :alt="`${item.id} image`"
              style="max-width: 3vw; max-height: 6vh"
            />
            <h3>{{ item.name }}</h3>
          </div>
          <div class="description markdown-preview">
            <span v-html="md.render(item.text)"></span>
            <div class="reactions" v-if="item.reactions">Reactions</div>
            <hr v-if="item.last_message" />
            <div
              v-if="item.last_message"
              class="forum-last-message"
              :class="{ clamped: !expandedForum[item.forum?.id] }"
            >
              <div class="user-name-inline">
                <v-avatar size="40">
                  <v-img
                    class="mx-auto"
                    height="300"
                    max-width="500"
                    :src="item.last_message.creator.avatar?.path ?? '/placeholders/users/default.png'"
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
                      <v-img class="mx-auto" src="/placeholders/users/default.png"></v-img>
                    </template>
                  </v-img>
                </v-avatar>
                <span>{{ item.last_message.creator.name }}</span>
              </div>
              <div class="message-content" v-html="md.render(item.last_message.text)"></div>
              <div class="gradient-overlay" v-if="!expandedForum[item.forum?.id]"></div>
            </div>
            <v-btn size="small" variant="text" @click="goToDiscussion(item.forum?.id)">
              Читать обсуждение
            </v-btn>
          </div>
        </div>
        <div class="news-action" v-if="useAuthStore().isAdmin">
          <div class="news-context">
            <ul>
              <li>
                <button @click="pinNews(item.id)"><v-icon size="18" icon="mdi-pin"></v-icon></button>
              </li>
              <li>
                <button @click="openNewsSettings(item)"><i class="bi bi-wrench"></i></button>
              </li>
              <li>
                <button @click="editNews(item)"><i class="bi bi-pencil"></i></button>
              </li>
            </ul>
          </div>
        </div>
      </li>
    </ul>

    <div v-if="pinnedNews.length > 0" class="news-separator"></div>

    <ul v-if="isCommonNewsLoaded && news.length > 0" class="common-news">
      <li v-for="item in news" :key="item.id">
        <div class="news-post fill-content">
          <div class="name-line">
            <img
              :src="item.image"
              :alt="`${item.id} image`"
              style="max-width: 3vw; max-height: 6vh"
            />
            <h3>{{ item.name }}</h3>
          </div>
          <div class="description markdown-preview">
            <span v-html="md.render(item.text)"></span>
            <div class="reactions" v-if="item.reactions">Reactions</div>
            <hr v-if="item.last_message" />
            <div
              v-if="item.last_message"
              class="forum-last-message"
              :class="{ clamped: !expandedForum[item.forum?.id] }"
            >
              <div class="user-name-inline">
                <v-avatar size="40">
                  <v-img
                    class="mx-auto"
                    height="300"
                    max-width="500"
                    :src="item.last_message.creator.avatar?.path ?? '/placeholders/users/default.png'"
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
                      <v-img class="mx-auto" src="/placeholders/users/default.png"></v-img>
                    </template>
                  </v-img>
                </v-avatar>
                <span>{{ item.last_message.creator.name }}</span>
              </div>
              <div class="message-content" v-html="md.render(item.last_message.text)"></div>
              <div class="gradient-overlay" v-if="!expandedForum[item.forum?.id]"></div>
            </div>
            <v-btn size="small" variant="text" @click="goToDiscussion(item.forum?.id)">
              Читать обсуждение
            </v-btn>
          </div>
        </div>
        <div class="news-action" v-if="useAuthStore().isAdmin">
          <div class="news-context">
            <ul>
              <li>
                <button @click="pinNews(item.id)"><i class="bi bi-pin"></i></button>
              </li>
              <li>
                <button @click="openNewsSettings(item)"><i class="bi bi-wrench"></i></button>
              </li>
              <li>
                <button @click="editNews(item)"><i class="bi bi-pencil"></i></button>
              </li>
            </ul>
          </div>
        </div>
      </li>
    </ul>
    <v-pagination v-if="newsPageCount>1" @click="fetchNews" v-model="newsPage" :length="newsPageCount"></v-pagination>
  </div>
  </div>

  <v-dialog
    v-if="editPinnedNewsDialog"
    v-model="editPinnedNewsDialog.settingsDialog"
    max-width="600"
  >
    <v-card>
      <v-card-title class="d-flex">
        Настройки новости
        <v-spacer />
        <v-btn icon @click="editPinnedNewsDialog.settingsDialog = false">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-card-title>
      <v-divider />

      <v-card-text>
        <v-text-field
          label="Название"
          v-model="editPinnedNewsDialog.name"
          :loading="isLoading"
        />
        <v-row class="mb-4" align="center">
          <v-col cols="3">
            <v-img height="80" :src="editPinnedNewsDialog.image"/>
          </v-col>
          <v-col cols="9">
            <v-select
              :loading="isLoading"
              v-model="editPinnedNewsDialog.image"
              variant="solo-filled"
              label="Тип"
              clearable
              required
              :items="typeItems"
              item-value="icon"
              item-title="name"
            />
          </v-col>
        </v-row>
      </v-card-text>

      <v-divider />
      <v-card-actions>
        <v-spacer />
        <v-btn :loading="isLoading" color="primary" @click="saveNewsSettings">
          Сохранить
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>


  <v-dialog
    v-if="editNewsText"
    v-model="editNewsText"
    max-width="900"
  >
    <v-card>
      <v-card-title class="d-flex">
        Редактировать новость
        <v-spacer />
        <v-btn icon @click="editNewsText = null">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-card-title>
      <v-divider />

      <v-card-text>
        <MarkdownEditor @refresh-news="fetchAllNews" v-model="editNewsText" :key="editNewsText.id"/>
      </v-card-text>
    </v-card>
  </v-dialog>




</template>

<style>

:root {
  --text-color: #1e1e1e;
  --bg-color: #ffffff;
  --block-bg: #f0f0f0;
  --accent-color: #ff9158;
  --border-color: #ccc;
  --hover-bg: #eaeaea;
  --markdown-strong: #000;
  --blockquote-bg: #f5f5f5;
  --blockquote-color: #444;
  --code-bg: #eee;
  --code-color: #d6336c;
  --table-header-bg: #ddd;
  --table-cell-bg: #fff;
}

html[data-theme='dark'] {
  --text-color: #e0e0e0;
  --bg-color: #1e1e1e;
  --block-bg: #2b2b2b;
  --accent-color: #ff9158;
  --border-color: #444;
  --hover-bg: #555;
  --markdown-strong: #fff;
  --blockquote-bg: #2a2a2a;
  --blockquote-color: #a0e0a0;
  --code-bg: #2d2d2d;
  --code-color: #ffcb6b;
  --table-header-bg: #333;
  --table-cell-bg: #2a2a2a;
}

/* Тёмная тема */
html[data-theme='dark'] .profile-block {
  background-image: url('profile-dark.svg');
}
html[data-theme='dark'] .forum-block {
  background-image: url('forum-dark.svg');
}
html[data-theme='dark'] .server-block {
  background-image: url('server-dark.svg');
}
html[data-theme='dark'] .event-block {
  background-image: url('event-dark.svg');
}
html[data-theme='dark'] .market-block {
  background-image: url('market-dark.svg');
}

/* Светлая тема */
html[data-theme='light'] .profile-block {
  background-image: url('profile-light.svg');
}
html[data-theme='light'] .forum-block {
  background-image: url('forum-light.svg');
}
html[data-theme='light'] .server-block {
  background-image: url('server-light.svg');
}
html[data-theme='light'] .event-block {
  background-image: url('event-light.svg');
}
html[data-theme='light'] .market-block {
  background-image: url('market-light.svg');
}

body {
  background-color: var(--bg-color);
  color: var(--text-color);
  transition: background-color 0.3s ease, color 0.3s ease;
}

.NewsPageComponent {

  h1 {
    color: var(--text-color);
    margin: 40px 0 24px 0;
  }

  .dashboard {
    width: 60vw;
  }

  /* dashboard-menu и блоки */

  .dashboard-menu {
    margin: 5vh 6vw 0 6vw;
    padding: 20px;
    display: grid;
    grid-template-columns: 1fr 1fr 1.2fr;
    gap: 20px;
    border-radius: 10px;
    background-color: var(--bg-color);
    color: var(--text-color);
  }

  .dashboard-menu > div {
    background-color: var(--block-bg);
    border-radius: 8px;
    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
    text-align: center;
    font-size: 16px;
    cursor: pointer;
    color: var(--accent-color);
    -webkit-text-stroke: 1px solid black;
    transition: transform 0.2s ease, box-shadow 0.2s ease;
  }

  .dashboard-menu > div:hover {
    transform: translateY(-5px);
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.3);
  }

  /* Блоки с изображениями */

  .dashboard-menu > div:nth-child(1) {
    background-position: center;
    background-size: cover;
    display: flex;
    justify-content: end;
    align-items: flex-end;
    padding-right: 5%;
    padding-bottom: 5%;
  }

  .dashboard-menu > div:nth-child(2) {
    background-position: center;
    background-size: cover;
  }

  .dashboard-menu > div:nth-child(3) {
    background-position: center;
    background-size: cover;
  }

  .dashboard-menu > div:nth-child(4) {
    background-position: center;
    background-size: cover;
    display: flex;
    justify-content: space-around;
  }

  .dashboard-menu > div:nth-child(5) {
    background-position: center;
    background-size: cover;
    min-height: 25vh;
    grid-area: 1 / 3 / 3;
    display: flex;
    justify-content: space-around;
  }

  /* pinned */

  .pinned {
    border: 3px solid var(--accent-color);
    border-radius: 10px;
    padding: 20px;
    background-color: var(--block-bg);
    box-shadow: 0 0 15px var(--accent-color);
  }

  .pinned li, .common-news li {
    display: flex;
  }

  .name-line,
  .user-name-inline {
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
    color: var(--text-color);
  }

  .news-action {
    border-left: 1px solid var(--border-color);
    display: block;
    overflow: hidden;
    width: 0;
    max-width: 6rem;
    padding-left: 16px;
    transform: translateX(-10px);
    opacity: 0;
    transition: opacity 0.3s ease, transform 0.3s ease, width 1s ease;
  }

  .news-context {
    list-style: none;
    padding: 0;
    margin: 0;
  }

  .news-context ul {
    margin: 0;
    padding: 0;
  }

  .news-context ul li {
    width: fit-content;
  }

  .news-context button {
    background-color: var(--border-color);
    color: var(--text-color);
    border: none;
    padding: 8px 12px;
    border-radius: 6px;
    cursor: pointer;
    transition: background-color 0.2s;
  }

  .news-context button:hover {
    background-color: var(--hover-bg);
  }

  .news-block > ul li:hover > .news-action {
    width: 100%;
    display: block;
    opacity: 1;
    transform: translateX(0);
  }

  .common-news > li{
    list-style: none;
  }

  .common-news,
  .pinned,
  .common-news li,
  .pinned li {
    background-color: var(--block-bg);
    color: var(--text-color);
    border-radius: 8px;
    margin-bottom: 12px;
    padding: 16px;
    box-shadow: 0 2px 6px var(--accent-color);
  }

  .description {
    background-color: var(--bg-color);
    color: var(--text-color);
    padding: 12px;
    border-radius: 8px;
  }

  .description span {
    display: block;
    margin-bottom: 8px;
    color: #bbb;
  }

  .description hr {
    border: none;
    border-top: 1px solid var(--border-color);
    margin: 8px 0;
  }

  .reactions {
    margin-bottom: 8px;
    color: #777;
  }

  .forum-last-message {
    display: flex;
    align-items: center;
    gap: 12px;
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

  .news-separator {
    margin: 24px 0;
    border-top: 1px solid var(--border-color);
    opacity: 0.6;
  }

  .markdown-preview :deep(h1) {
    font-size: 2.25rem;
    border-bottom: 2px solid var(--border-color);
    padding-bottom: 0.3em;
  }

  .markdown-preview :deep(h2) {
    font-size: 1.75rem;
    border-bottom: 1px solid var(--border-color);
    padding-bottom: 0.2em;
  }

  .markdown-preview :deep(h3) {
    font-size: 1.5rem;
  }

  .markdown-preview :deep(h4) {
    font-size: 1.25rem;
  }

  .markdown-preview :deep(h5) {
    font-size: 1.125rem;
  }

  .markdown-preview :deep(h6) {
    font-size: 1rem;
    color: #aaa;
  }

  .markdown-preview :deep(p) {
    margin-bottom: 1em;
  }

  .markdown-preview :deep(strong) {
    font-weight: bold;
    color: var(--markdown-strong);
  }

  .markdown-preview :deep(em),
  .markdown-preview :deep(s) {
    color: var(--text-color);
  }

  .markdown-preview :deep(blockquote) {
    border-left: 4px solid #4caf50;
    background: var(--blockquote-bg);
    padding: 0.5em 1em;
    margin: 1em 0;
    color: var(--blockquote-color);
    font-style: italic;
  }

  .markdown-preview :deep(ul),
  .markdown-preview :deep(ol) {
    padding-left: 1.5em;
    margin-bottom: 1em;
  }

  .markdown-preview :deep(li) {
    margin-bottom: 0.5em;
  }

  .markdown-preview :deep(li input[type='checkbox']) {
    margin-right: 0.5em;
  }

  .markdown-preview :deep(table) {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 1.5em;
  }

  .markdown-preview :deep(th),
  .markdown-preview :deep(td) {
    border: 1px solid var(--border-color);
    padding: 8px 12px;
    text-align: left;
  }

  .markdown-preview :deep(th) {
    background: var(--table-header-bg);
    color: var(--text-color);
  }

  .markdown-preview :deep(td) {
    background: var(--table-cell-bg);
    color: var(--text-color);
  }

  .markdown-preview :deep(img) {
    max-width: 100%;
    border-radius: 8px;
    margin: 1em 0;
  }

  .markdown-preview :deep(a) {
    color: #4dabf7;
    text-decoration: underline;
  }

  .markdown-preview :deep(code) {
    background: var(--code-bg);
    color: var(--code-color);
    padding: 2px 6px;
    border-radius: 4px;
    font-family: 'Fira Code', monospace;
    font-size: 0.95em;
  }

  .markdown-preview :deep(pre code) {
    display: block;
    background: var(--code-bg);
    color: var(--text-color);
    padding: 16px;
    border-radius: 8px;
    overflow-x: auto;
    white-space: pre;
    font-size: 0.95em;
  }

  /* прочее */

  .forum-last-message .message-content {
    height: 7vh;
    overflow: hidden;
  }

  .message-content {
    position: relative;
    overflow: hidden;
  }

  .clamped {
    max-height: 30em;
    overflow: hidden;
  }

  .gradient-overlay {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 3em;
    background: linear-gradient(rgba(30, 30, 30, 0), var(--bg-color));
    pointer-events: none;
  }

  .forum-last-wrapper,
  .news-desc-wrapper {
    position: relative;
    margin-bottom: 1em;
  }

  .fill-content {
    width: -webkit-fill-available;
  }

  .news-block {
    padding-left: 6vw;
    padding-right: 6vw;
  }
}
</style>

