<template>
  <v-infinite-scroll :height="300" side="start" :items="posts" @load="load">
    <template v-for="(post, index) in posts" :key="post.id">
      <div :class="['pa-2', index % 2 === 0 ? 'bg-grey-lighten-2' : '']">
        {{ post.text }}
      </div>
    </template>
  </v-infinite-scroll>
</template>

<script setup>
import { useDevStore } from '@/stores/dev.js'
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const posts = ref([])
const loaded = ref(false)
const perPageSetting = ref(50)
const hasMore = ref(true)
const nextItemsLink = ref(`${useDevStore().host}/messages/5?per_page=${perPageSetting.value}`)

const fetchPosts = async () => {
  if (!route.params.id || !hasMore.value) return

  try {
    const response = await fetch(nextItemsLink.value)
    const data = await response.json()

    if (data.data.length > 0) {
      posts.value.push(...data.data)
      if (data.links.next != null) {
        nextItemsLink.value = `${data.links.next}&per_page=${perPageSetting.value}`
      } else {
        hasMore.value = false
      }
    } else {
      hasMore.value = false
    }

    loaded.value = true
  } catch (error) {
    console.error('Ошибка при загрузке постов:', error)
  }
}

const load = async ({ done }) => {
  await fetchPosts()
  done(hasMore.value ? 'ok' : 'empty')
}

onMounted(fetchPosts)
</script>
