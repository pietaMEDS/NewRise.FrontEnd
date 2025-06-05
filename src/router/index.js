import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('../views/NewsPage.vue'),
    },
    {
      path: '/news',
      name: 'newsCreator',
      component: () => import('../views/NewsCreator.vue'),
    },
    {
      path: '/error',
      children:[
        {
          path: '401',
          name: '401',
          component: () => import('../views/errors/Error-401.vue'),
        },
        {
          path: '403',
          name: '403',
          component: () => import('../views/errors/Error-403.vue'),
        },
        {
          path: '404',
          name: '404',
          component: () => import('../views/errors/Error-404.vue'),
        },
        {
          path: '410',
          name: '410',
          component: () => import('../views/errors/Error-410.vue'),
        },
        {
          path: '423',
          name: '423',
          component: () => import('../views/errors/Error-423.vue'),
        },
      ],
    },
    {
      path: '/registration',
      name: 'registration',
      component: () => import('../views/RegistrationPage.vue'),
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/LoginPage.vue'),
    },
    {
      path: '/profile/:id',
      alias: '/profile',
      name: 'profile',
      component: () => import('../views/UserProfile.vue'),
    },
    // {
    //   path: '/forum/:id',
    //   name: 'forum',
    //   component: () => import('../views/Forum-Main.vue'),
    // },
    {
      path: '/forum',
      name: 'forumthemes',
      component: () => import('../views/Forum-Themes.vue'),
    },
    {
      path: '/forum/chat/:id',
      name: 'forumchat',
      component: () => import('../views/forum-chat.vue'),
    },
    {
      path: '/admin',
      name: 'admin',
      component: () => import('../views/AdminPage.vue'),
    },
    {
      path: '/admin/logs/:id',
      name: 'logs',
      component: () => import('../views/LogsPage.vue'),
    },
    {
      path: '/report',
      name: 'report',
      redirect: '/423',
      // component: () => import('../views/ReportPage.vue'),
    },
    {
      path: '/reports/:link',
      name: 'reports',
      redirect: '/423',
      // component: () => import('../views/ReportChat.vue'),
    },
    {
      path: '/CF_CUXUI_results',
      name: 'CF_CUXUI_results',
      redirect: '/423',
      // component: () => import('../views/CF_CUXUI_results.vue'),
    },
    {
      path: '/calendar',
      name: 'calendar',
      component: () => import('../views/CalendarPage.vue'),
    },

    {
      path: '/:pathMatch(.*)*',
      redirect: '/404',
    },

    {
      path: '/test',
      name: 'test',
      component: () => import('../views/Test.vue'),
    },
  ],
})

export default router
