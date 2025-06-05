<template>
  <div class="d-flex align-center mb-2">
    <v-text-field
      ref="editableName"
      contenteditable
      class="editable-name text-h4 font-weight-bold px-2 py-1"
      @input="onInput"
      @keydown.enter.prevent="saveUserName"
    >{{ modelValue }}</v-text-field>

    <v-icon
      v-if="isEdit"
      icon="mdi-check-circle"
      size="20"
      class="ml-2"
      @click="saveUserName"
    />
  </div>
</template>

<script setup>
import { ref, watch, onMounted, nextTick } from 'vue'
import {useNotificationsStore} from "@/stores/pushNotifications.js";

// ✅ Правильные пропсы
const props = defineProps({
  modelValue: String,
  isEdit: Boolean, // ← получаем состояние редактирования
})

// ✅ Правильный emit для v-model
const emit = defineEmits(['update:modelValue', 'save'])

const editableName = ref(null)

// Обновляем значение из contenteditable
const onInput = (e) => {
  if (e.target.innerText.trim().length > 30){
    useNotificationsStore().addNotification('Info', "Имя не может быть больше 30 символов")
  }
  else {
    emit('update:modelValue', e.target.innerText.trim())
  }
}

// Автофокус при активации редактирования
watch(() => props.isEdit, (val) => {
  if (val) {
    nextTick(() => {
      const el = editableName.value
      if (!el) return

      el.focus()

      // Переместить курсор в конец
      const range = document.createRange()
      range.selectNodeContents(el)
      range.collapse(false)
      const sel = window.getSelection()
      sel.removeAllRanges()
      sel.addRange(range)
    })
  }
})


const saveUserName = () => {
  emit('save')
}
</script>

<style scoped>
.editable-name {
  display: inline-block;
  min-width: 8ch;
  max-width: 100%;
  border: 1px solid transparent;
  border-radius: 6px;
  outline: none;
  background-color: rgba(255, 255, 255, 0.05);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.editable-name {
  border-color: #2196f3;
  background-color: rgba(33, 150, 243, 0.1);
}
</style>
