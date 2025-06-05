<template>
  <div class="forum-posts">
    <div v-if="!loaded" class="loading">
      <div class="loading-spinner"></div>
    </div>

    <div v-else>
      <div class="chat-container">
        <v-infinite-scroll side="start" :items="posts" @load="load">
          <template v-for="(post, index) in posts" :key="post.id">
            <div
              class="message"
              v-if="post.status != 'deleted'"
              @contextmenu="setDoubleContext(post)"
              :id="`postID_` + post.id"
            >
              <!-- Левая панель -->
              <div class="user-info">
                <v-avatar size="80">
                  <v-img
                    class="mx-auto"
                    height="300"
                    max-width="500"
                    :src="post.creator.avatar?.path ?? '/placeholders/users/default.png'"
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
                <div class="username">{{ post.creator.name }}</div>
                <div class="rank">{{ post.creator.rank.name }}</div>
                <div>
                  <v-chip class="ma-2" label>
                    <v-icon icon="mdi-account" start></v-icon>
                    {{ post.creator.role.name }}
                  </v-chip>
                </div>
              </div>

              <!-- Правая панель -->
              <div class="message-content">
                <div class="message-header">
                  <div class="d-flex justify-end align-items-center">
                    <span v-if="post.created_at !== post.updated_at">
                      <span class="text-center">
                        <v-chip label> edited </v-chip>
                      </span>
                    </span>
                    <span class="date">{{ formatDate(post.created_at) }}</span>

                    <v-menu>
                      <template v-slot:activator="{ props }">
                        <v-btn
                          icon="mdi-dots-vertical"
                          variant="plain"
                          v-bind="props"
                          style="background-color: none"
                          @click.capture="CalculateMessageActions(post)"
                        ></v-btn>
                      </template>

                      <v-list>
                        <v-list-item v-for="(item, i) in SelectedPostActions" :key="i" :value="i">
                          <v-list-item-title @click="item.action">{{
                            item.name
                          }}</v-list-item-title>
                        </v-list-item>
                      </v-list>
                    </v-menu>
                  </div>
                </div>
                <div class="message-text markdown-preview">
                  <div class="reaction" v-if="post.reaction">
                    <div class="reaction-header">@{{ post.reaction.creator.name }}</div>
                    <div
                      class="reaction-content"
                      @click="post.reaction.showFull = !post.reaction.showFull"
                    >
                      <transition name="expand">
                        <div v-if="post.reaction.showFull" class="reaction-text">
                          <p
                            v-for="(postText, index) in post.reaction.text.split(`\n`)"
                            :key="index"
                            v-html="md.render(postText)"
                          ></p>
                        </div>
                      </transition>
                      <transition name="expand">
                        <div
                          v-if="!post.reaction.showFull"
                          class="reaction-text"
                          v-html="
                            md.render(
                              post.reaction.text.length > 20
                                ? post.reaction.text.slice(0, 20) + '...'
                                : post.reaction.text,
                            )
                          "
                        ></div>
                      </transition>
                    </div>
                  </div>

                  <p
                    v-for="(postText, postTextIndex) in post.text.split(`\n`)"
                    v-bind:key="postTextIndex"
                    v-html="md.render(postText)"
                  ></p>
                </div>
              </div>
            </div>
          </template>
        </v-infinite-scroll>
      </div>

      <div class="new-post-container">
        <div class="new-post-header">
          <div class="reply-creator" v-if="ReplyPost">
            <div class="reply-creator-avatar">
              <v-avatar>
                <v-img
                  class="mx-auto"
                  height="300"
                  max-width="500"
                  :src="ReplyPost.creator.avatar?.path ?? '/placeholders/users/default.png'"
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
            </div>
            <div class="reply-creator-name">{{ ReplyPost.creator.name }}</div>
            <div
              class="reply-creator-text markdown-preview"
              v-html="
                md.render(
                  ReplyPost.text.length > 20 ? ReplyPost.text.slice(0, 20) + '...' : ReplyPost.text,
                )
              "
            ></div>
            <div class="reply-cancel">
              <v-btn icon="mdi-close" variant="outlined" @click="cancelReply"> </v-btn>
            </div>
          </div>
        </div>
        <div class="new-post-body">
          <div class="message-editor" @click="focusInput" style="cursor: text">
            <div
              v-if="!isFocused"
              class="markdown-preview pa-4"
              :class="{ 'text-grey-lighten-2': !newPost }"
              v-html="renderedMarkdown"
            />

            <v-textarea
              v-else
              ref="editor"
              v-model="newPost"
              variant="solo-filled"
              auto-grow
              clearable
              bg-color="#2c2c2c"
              color="primary"
              placeholder="Напишите сообщение..."
              hide-details
              @blur="isFocused = false"
              @keyup.ctrl.enter="createPost"
            />
          </div>
        </div>
        <div class="new-post-footer">
          <v-btn :loading="isLoading" @click="createPost" :disabled="!loaded || !newPost.trim() || isLoading">Отправить</v-btn>
          <button @click="cancelReply" v-if="ReplyPost">Отменить</button>
        </div>
      </div>
    </div>

    <div v-if="showModal" class="modal-overlay" @click="closeModal">
      <div class="modal-content" @click.stop>
        <h3>Редактировать пост</h3>
        <textarea v-model="EditPost.text" placeholder="Напишите ваше сообщение..."></textarea>
        <button @click="updatePost">Сохранить</button>
        <button @click="closeModal">Закрыть</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed, nextTick } from 'vue'
import { createRouter, createWebHashHistory, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import router from '@/router'
import { useContextAditionsActionsStore } from '@/stores/contextFunctions'
import Pusher from 'pusher-js'
import { useDevStore } from '@/stores/dev'
import { useNotificationsStore } from '@/stores/pushNotifications.js'
import markdownit from 'markdown-it'
import { full as emoji } from 'markdown-it-emoji'
import markdown_it_checkbox from 'markdown-it-task-checkbox'

const authStore = useAuthStore()
const route = useRoute()
const loaded = ref(false)
const isLoading = ref(false)
const posts = ref([])
const newPost = ref('')
const SelectedPostActions = ref({})
const currentUserId = authStore.user_id
const showModal = ref(false)
const EditPost = ref('')
const ReplyPost = ref('')
const messageActions = ref()
const contextActionsStore = useContextAditionsActionsStore()
const socket = ref(null)
const channel = ref(null)
const notificationStore = useNotificationsStore()
const newPostRule = [(v) => v.length <= 1000 || 'Max 1000 characters']
const perPageSetting = ref(10)
const hasMore = ref(true)
const isFocused = ref(false)
const editor = ref(null)
const nextItemsLink = ref(
  `${useDevStore().host}/messages/${route.params.id}?per_page=${perPageSetting.value}`,
)
const md = markdownit({
  html: false,
  linkify: true,
  typographer: true,
})
  .use(emoji /* , options */)
  .use(markdown_it_checkbox)

const scrollToBottom = () => {
  nextTick(() => {
    setTimeout(() => {
      const chatContainer = document.querySelector('.chat-container')
      if (chatContainer) {
        chatContainer.scrollTop = chatContainer.scrollHeight
        console.log('Скроллим вниз:', chatContainer.scrollHeight)
      } else {
        console.error('❌ Элемент .chat-container не найден')
      }
    }, 100)
  })
}

function focusInput() {
  isFocused.value = true
  nextTick(() => editor.value?.focus())
}

const connectChatSocket = () => {
  socket.value = new Pusher('c99fad2f51f6408f6964', {
    cluster: 'eu',
    encrypted: true,
  })

  // Create channel for this forum
  channel.value = socket.value.subscribe(`forum-chat-${route.params.id}`)

  // Bind to new post events
  channel.value.bind('new-post', (data) => {
    posts.value.push(data.post)
  })

  // Bind to updated post events
  channel.value.bind('updated-post', (data) => {
    console.log('Updated post received:', data)
    const index = posts.value.findIndex((post) => {
      post.id === data.post.id
    })

    if (index !== -1) {
      posts.value[index] = data.post
    }
  })
  // Bind to post delete events
  channel.value.bind('delete-post', (data) => {
    console.log('Post delete received:', data)
    const index = posts.value.findIndex((post) => post.id === data.post.id)
    if (index !== -1) {
      posts.value[index].text = `{ Сообщение удалено }`
    }
  })

  // Handle connection states
  socket.value.connection.bind('connected', () => {
    console.log('Connected to Pusher')
  })

  socket.value.connection.bind('disconnected', () => {
    console.log('Disconnected from Pusher')
  })

  socket.value.connection.bind('error', (error) => {
    console.error('Pusher connection error:', error)
  })
}

const formatDate = (date) => {
  return new Date(date).toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const CalculateMessageActions = (post) => {
  if (post.creator.id == currentUserId || useAuthStore().isModerator) {
    SelectedPostActions.value = [
      {
        name: 'Ответить...',
        action: async function () {
          replyToPost(post)
        },
      },
      {
        name: 'Удалить сообщение',
        action: async function () {
          deletePost(post)
        },
      },
      {
        name: 'Изменить сообщение',
        action: async function () {
          editPost(post)
        },
      },
    ]
  } else {
    SelectedPostActions.value = [
      {
        name: 'Ответить...',
        action: async function () {
          replyToPost(post)
        },
      },
    ]
  }
}

const setDoubleContext = (post) => {
  if (post.creator.id === currentUserId || useAuthStore().isModerator) {
    messageActions.value = [
      {
        name: 'Ответить...',
        action: async function () {
          replyToPost(post)
        },
      },
      {
        name: 'Удалить сообщение',
        action: async function () {
          deletePost(post)
        },
      },
      {
        name: 'Изменить сообщение',
        action: async function () {
          editPost(post)
        },
      },
      {
        name: 'Перейти в профиль',
        action: async function () {
          router.push('/profile/' + post.creator.id)
        },
      },
    ]
  } else {
    messageActions.value = [
      {
        name: 'Ответить...',
        action: async function () {
          replyToPost(post)
        },
      },
      {
        name: 'Перейти в профиль',
        action: async function () {
          router.push('/profile/' + post.creator.id)
        },
      },
    ]
  }

  contextActionsStore.setDoubleAction(messageActions)
}

const createPost = async () => {
  isLoading.value = true
  if (!newPost.value.trim()) return

  try {
    const post = {
      author: {
        id: currentUserId.value,
        name: 'Текущий пользователь',
        avatar: '/placeholders/users/default.png',
      },
      message_id: ReplyPost.value.id,
      text: newPost.value,
      forum_id: route.params.id, // Assuming the forum ID is passed as a route parameter
      createdAt: new Date(),
    }

    const response = await fetch(useDevStore().host + '/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authStore.token}`, // Replace yourTokenVariable with the actual token variable
      },
      body: JSON.stringify(post),
    })

    if (!response.ok) {
      throw new Error('Ошибка при отправке поста')
    }
    newPost.value = ''
    ReplyPost.value = ''
  } catch (error) {
    notificationStore.addNotification(
      'Error',
      'При отправки сообщения произошла ошибка',
    )
    console.error('Ошибка при создании поста:', error)
  }
  isLoading.value = false
}

const fetchPosts = async () => {
  if (!route.params.id || !hasMore.value) return

  try {
    const chatContainer = document.querySelector('.chat-container')
    let prevScrollHeight = chatContainer ? chatContainer.scrollHeight : 0

    const response = await fetch(nextItemsLink.value)
    const data = await response.json()

    if (data.data.length > 0) {
      const prevHeightBeforeUpdate = chatContainer ? chatContainer.scrollHeight : 0

      posts.value.unshift(...data.data.reverse())

      nextTick(() => {
        if (chatContainer) {
          // Сохраняем позицию скролла после обновления
          const heightDiff = chatContainer.scrollHeight - prevHeightBeforeUpdate
          chatContainer.scrollTop += heightDiff
        }
      })

      if (data.links.next != null) {
        nextItemsLink.value = `${data.links.next}&per_page=${perPageSetting.value}`
      } else {
        hasMore.value = false
      }
    } else {
      hasMore.value = false
    }

    loaded.value = true

    // Если первая загрузка - скроллим вниз
    if (data.links.prev == null) {
      scrollToBottom()
    }
  } catch (error) {
    console.error('Ошибка при загрузке постов:', error)
  }
}

const load = async ({ done }) => {
  await fetchPosts()
  done(hasMore.value ? 'ok' : 'empty')
}

const editPost = (post) => {
  if (post.creator.id == authStore.user_id || authStore.isAdmin) {
    EditPost.value = post
    showModal.value = true
  } else {
    console.log(`no access`)
  }
}

const deletePost = async (post) => {
  if (post.creator.id != authStore.user_id && useAuthStore().isModerator) {
    console.log(useAuthStore().isModerator)
    console.log('no access')
    return null
  }
  try {
    const response = await fetch(`${useDevStore().host}/messages/${post.id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${authStore.token}`,
      },
    })

    if (!response.ok) {
      throw new Error('Ошибка при удалении поста')
    }

    posts.value = posts.value.filter((post) => post.id !== postId)
  } catch (error) {
    console.error('Ошибка при удалении поста:', error)
  }
}

const closeModal = () => {
  showModal.value = false
  EditPost.value = '' // Clear the textarea when closing the modal
}

const updatePost = async () => {
  // if (!newPost.value.trim()) return;

  const response = await fetch(`${useDevStore().host}/messages/${EditPost.value.id}/edit`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${authStore.token}`,
    },
    body: JSON.stringify({ text: EditPost.value.text }),
  })

  if (!response.ok) {
    throw new Error('Ошибка при обновлении поста')
  }

  const updatedPost = await response.json()
  const index = posts.value.findIndex((p) => p.id === updatedPost.id)
  if (index !== -1) {
    posts.value[index] = updatedPost // Update the post in the local state
  }
  closeModal()
}

const replyToPost = (post) => {
  ReplyPost.value = post
  // newPost.value = `@${post.creator.name}:${post.id} ${newPost.value}`
}

const cancelReply = () => {
  ReplyPost.value = '' // Сбрасываем ответ на пост
}

const renderedMarkdown = computed(() =>
  newPost.value.trim() ? md.render(newPost.value) : '<i>Нажмите, чтобы начать писать...</i>',
)

onMounted(async () => {
  setTimeout(() => {
    if (!loaded.value) {
      posts.value = [
        {
          id: 1,
          text: 'Loading...',
          creator: {
            id: 1,
            name: 'System',
          },
          created_at: new Date(),
          updated_at: new Date(),
        },
      ]
      loaded.value = true
    }
  }, 20000)
  await fetchPosts()
  connectChatSocket() // Only call connectChatSocket once
})

onUnmounted(() => {
  // Clean up Pusher subscription when component is unmounted
  if (channel.value) {
    channel.value.unsubscribe()
  }
  if (socket.value) {
    socket.value.disconnect()
  }
})
</script>

<style scoped>
.message-header > div span {
  margin-left: 10px;
}

.chat-container {
  background: #1e1e1e;
  color: #fff;
  padding: 15px;
  border-radius: 8px;
  overflow-y: scroll;
  height: 70vh;
}

.message {
  display: flex;
  padding: 15px;
  background: #2b2b2b;
  border-radius: 8px;
  margin-bottom: 15px;
}

.username {
  font-size: 18px;
  font-weight: bold;
  margin-top: 5px;
}

.rank {
  font-size: 14px;
  color: #aaa;
  margin: 2px 0;
}

.role {
  font-size: 12px;
  background: #2f855a;
  padding: 5px 10px;
  border-radius: 4px;
  display: inline-block;
}

.message-content {
  flex: 1;
  padding-left: 15px;
}

.message-header {
  font-size: 14px;
  color: #bbb;
  margin-bottom: 5px;
  border-bottom: 2px solid #444;
}

.message-text {
  font-size: 16px;
  padding: 10px;
  border-radius: 6px;
}

.forum-posts {
  max-width: 95%;
  margin: 0 auto;
  padding: 20px;
}

.date {
  color: #666;
  font-size: 0.9em;
}

.post-actions {
  display: flex;
  gap: 10px;
}

.new-post {
  margin-top: 20px;
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

textarea {
  width: 100%;
  padding: 15px;
  border: 1px solid #ddd;
  border-radius: 4px;
  resize: vertical;
  min-height: 100px;
  margin-bottom: 10px;
}

button {
  padding: 10px 20px;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
  transition: background 0.2s;
}

button:disabled {
  background: #ccc;
}

.loading {
  display: flex;
  justify-content: center;
  padding: 40px;
}

.loading-spinner {
  width: 30px;
  height: 30px;
  border: 2px solid #f3f3f3;
  border-top: 2px solid #007bff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
}

.modal-content {
  background: linear-gradient(45deg, rgba(20, 0, 0, 0.7), rgba(0, 0, 0));
  padding: 20px;
  border-radius: 8px;
  width: 400px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.replyimg {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  margin-right: 10px;
}

.reaction-author {
  font-weight: bold;
  color: #0b4988;
  margin-right: 5px;
  font-size: 0.9em;
}

.user-info {
  width: 180px;
  text-align: center;
  padding-right: 15px;
  border-right: 2px solid #444;
}

.username {
  font-size: 18px;
  font-weight: bold;
  margin-top: 5px;
}

.rank {
  font-size: 14px;
  color: #aaa;
  margin: 2px 0;
}

.message-content {
  flex: 1;
  padding-left: 15px;
}

.message-header {
  font-size: 14px;
  color: #bbb;
  margin-bottom: 5px;
}

.reaction {
  position: relative;
  background-color: #353535;
  padding: 12px 15px;
  border-radius: 8px;
  margin-bottom: 12px;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.reaction:hover {
  background-color: #404040;
}

/* "Стенд парикмахера" */
.reaction::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 8px;
  height: 100%;
  background-image: repeating-linear-gradient(
    45deg,
    #4caf50,
    #4caf50 6px,
    #2e7d32 6px,
    #2e7d32 12px
  );
  border-top-left-radius: 3px;
  border-bottom-left-radius: 3px;
}

.reaction-header {
  font-weight: bold;
  color: #4caf50;
  font-size: 15px;
  margin-bottom: 6px;
  background-color: rgba(76, 175, 80, 0.1);
  padding: 4px 8px;
  border-radius: 4px;
  display: inline-block;
}

.reaction-content {
  background-color: #333;
  color: #fff;
  padding: 10px;
  border-radius: 8px;
  cursor: pointer;
  margin-top: 10px;
}

.reaction-content:hover {
  background-color: #444;
}

.expand-enter-active,
.expand-leave-active {
  transition:
    max-height 0.4s ease,
    opacity 0.4s ease;
}

.expand-enter-from,
.expand-leave-to {
  max-height: 0;
  opacity: 0;
}

.expand-enter-to,
.expand-leave-from {
  max-height: 700px;
  opacity: 1;
}

.new-post-container {
  background-color: #2b2b2b;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 0 15px rgba(0, 0, 0, 0.4);
  color: #fff;
  margin-top: 20px;
}

.new-post-header {
  margin-bottom: 15px;
}

.reply-creator {
  display: flex;
  align-items: center;
  background-color: #3a3a3a;
  padding: 10px;
  border-radius: 8px;
}

.reply-creator-avatar {
  margin-right: 10px;
}

.reply-creator-name {
  font-weight: bold;
  margin-right: 10px;
  color: #4caf50;
}

.reply-creator-text {
  color: #ccc;
  font-style: italic;
  width: -webkit-fill-available;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.new-post-body {
  margin-bottom: 15px;
}

.new-post-footer {
  display: flex;
  gap: 10px;
}

.new-post-footer button {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  background-color: #4caf50;
  color: #fff;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.new-post-footer button:hover {
  background-color: #45a049;
}

.new-post-footer button:disabled {
  background-color: #666;
  cursor: not-allowed;
}

.new-post-footer button:nth-child(2) {
  background-color: #e53935;
}

.new-post-footer button:nth-child(2):hover {
  background-color: #d32f2f;
}

:deep(.v-counter) {
  color: #a9a9a9;
}

.markdown-preview {
  background-color: #1e1e1e;
  color: #e0e0e0;
  min-height: 120px;
  border-radius: 8px;
  overflow-wrap: break-word;
  transition: all 0.2s ease-in-out;
}

.markdown-preview :deep(h1) {
  font-size: 2.25rem;
  border-bottom: 2px solid #444;
  padding-bottom: 0.3em;
}
.markdown-preview :deep(h2) {
  font-size: 1.75rem;
  border-bottom: 1px solid #444;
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
  color: #fff;
}

.markdown-preview :deep(em) {
  font-style: italic;
  color: #ccc;
}

.markdown-preview :deep(s) {
  text-decoration: line-through;
  color: #888;
}

.markdown-preview :deep(blockquote) {
  border-left: 4px solid #4caf50;
  background: #2a2a2a;
  padding: 0.5em 1em;
  margin: 1em 0;
  color: #a0e0a0;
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
  border: 1px solid #444;
  padding: 8px 12px;
  text-align: left;
}

.markdown-preview :deep(th) {
  background: #333;
  color: #fff;
}

.markdown-preview :deep(td) {
  background: #2a2a2a;
  color: #ccc;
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
  background: #2d2d2d;
  color: #ffcb6b;
  padding: 2px 6px;
  border-radius: 4px;
  font-family: 'Fira Code', monospace;
  font-size: 0.95em;
}

.markdown-preview :deep(pre code) {
  display: block;
  background: #2a2a2a;
  color: #fff;
  padding: 16px;
  border-radius: 8px;
  overflow-x: auto;
  white-space: pre;
  font-size: 0.95em;
}
</style>
