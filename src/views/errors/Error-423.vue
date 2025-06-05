<template>
  <v-empty-state
    class="empty-state"
    headline="Ошибка 423"
    icon="mdi-alert-circle-outline"
    title="Ресурс временно недоступен"
    text="Этот элемент временно недоступен для изменений. Возможно, он редактируется другим пользователем или находится в процессе обновления."
  >
    <v-container>
      <v-row>
        <v-col cols="12" md="6">
          <RouterLink to="/" style="text-decoration: none;">
            <v-card
              prepend-icon="mdi-home"
              title="Главная страница"
              text="Перейдите на главную страницу, чтобы начать с начала."

            />
          </RouterLink>
        </v-col>

        <v-col cols="12" md="6">
          <RouterLink to="/forums" style="text-decoration: none;">
            <v-card
              prepend-icon="mdi-forum"
              title="Форумы"
              text="Обсуждайте темы с другими участниками сообщества."

            />
          </RouterLink>
        </v-col>

        <v-col cols="12" md="6" v-if="useAuthStore().isAuthenticated()">
          <RouterLink to="/profile" style="text-decoration: none;">
            <v-card
              prepend-icon="mdi-account-circle"
              title="Профиль"
              text="Просмотрите и настройте информацию своего профиля."

            />
          </RouterLink>
        </v-col>

        <v-col cols="12" md="6">
          <RouterLink to="/reports" style="text-decoration: none;">
            <v-card
              prepend-icon="mdi-bug"
              title="Сообщить об ошибке"
              text="Нашли баг? Расскажите нам, и мы его исправим."

            />
          </RouterLink>
        </v-col>
      </v-row>
    </v-container>
  </v-empty-state>
</template>

<script setup>
import { useAuthStore } from '@/stores/auth.js'
</script>

<style scoped>
/* Можно убрать .not-found-container, если не используется */

router-link {
  display: block;
  color: inherit;
}

.empty-state{
  height: 90vh;
}
</style>
