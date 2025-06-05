<template>
  <v-container v-if="useAuthStore().isAdmin">
    <v-row class="mb-4">
      <v-col>
        <v-text-field
          label="Название"
          clearable
          variant="solo-filled"
          v-model="formName"
          required
        />
      </v-col>
    </v-row>

    <v-row class="mb-4" align="center">
      <v-col cols="3">
        <v-img height="80" :src="formType" />
      </v-col>
      <v-col cols="9">
        <v-select
          v-model="formType"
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

    <v-row class="mb-4">
      <v-col cols="6">
        <v-checkbox v-model="formForum" label="Создать обсуждение" />
      </v-col>
      <v-col cols="6">
        <v-checkbox v-model="formIsPinned" label="Закрепить новость" />
      </v-col>
    </v-row>

    <v-row class="mb-4">
      <v-col cols="6">
        <div ref="editorRoot" />
      </v-col>
      <v-col cols="6">
        <div class="markdown-preview" v-html="result" />
      </v-col>
    </v-row>

    <v-btn :loading="isLoading" color="primary" @click="submitNews" block>Опубликовать</v-btn>
  </v-container>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import Editor from '@toast-ui/editor'
import '@toast-ui/editor/dist/toastui-editor.css'
import markdownit from 'markdown-it'
import { useDevStore } from '@/stores/dev.js'
import { useAuthStore } from '@/stores/auth.js'
import router from '@/router/index.js'

const formName = ref('')
const formType = ref('')
const formForum = ref(false)
const formIsPinned = ref(false)
const editorRoot = ref(null)
const editorInstance = ref(null)
const result = ref('')
const md = markdownit()
const isLoading = ref(false)

const typeItems = [
  { name: 'Предупреждение', icon: '/icons/warnicon.svg' },
  { name: 'warn', icon: '/' },
]

onMounted(() => {
  if (!useAuthStore().isAdmin) {
    router.push({ name: '404' })
    return false
  }

  editorInstance.value = new Editor({
    el: editorRoot.value,
    height: '500px',
    initialEditType: 'markdown',
    previewStyle: 'none',
    events: {
      change: () => {
        const markdown = editorInstance.value.getMarkdown()
        result.value = md.render(markdown)
      },
    },
  })
})

async function submitNews() {
  isLoading.value = true
  const markdown = editorInstance.value.getMarkdown()
  const response = await fetch(`${useDevStore().host}/news`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${useAuthStore().token}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      name: formName.value,
      text: markdown,
      image: formType.value,
      isPinned: formIsPinned.value,
      needForum: formForum.value,
    }),
  })
  isLoading.value = false
  await router.push({name: 'home'})
}
</script>

<style scoped>
.markdown-preview {
  background: #1e1e1e;
  border: 1px solid #333;
  padding: 16px;
  border-radius: 8px;
  color: #ccc;
  max-height: 600px;
  overflow-y: auto;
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

.v-container {
  max-width: 960px;
  margin: auto;
  background-color: #1e1e1e;
  padding: 24px;
  border-radius: 16px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
  color: #ccc;
}

.v-select .v-field__input,
.v-text-field .v-field__input {
  color: #e0e0e0;
}

.v-label {
  color: #aaa !important;
}

.v-checkbox .v-label {
  color: #ccc !important;
}

.v-img {
  border-radius: 12px;
  object-fit: contain;
  background-color: #2e2e2e;
  padding: 4px;
}

.markdown-preview {
  background: #1e1e1e;
  border: 1px solid #333;
  padding: 16px;
  border-radius: 8px;
  color: #ccc;
  max-height: 500px;
  overflow-y: auto;
  font-size: 0.95rem;
}

.v-btn {
  margin-top: 24px;
  font-weight: 600;
  letter-spacing: 0.5px;
  border-radius: 12px;
}

:deep(.ProseMirror) {
  color: white;
}
</style>
