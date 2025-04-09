<template>
  <div v-if="userVerified" class="admin-page">
    <nav class="navigation-menu">
      <ul>
        <li v-if="selectedTab.tabletabs" @click="selectedTab.tabletabs = null">
          <i class="bi bi-house-door"></i>
        </li>
        <li v-for="tab in tabs" v-bind:key="tab.id" @click="FetchData(tab)">{{ tab.name }}</li>
      </ul>
    </nav>
    <div class="content">
      <table v-if="selectedTab.tabletabs">
        <tr>
          <td v-for="tabItem in selectedTab.tabletabs" v-bind:key="tabItem.id">
            {{ tabItem.name }}
          </td>
          <td style="width: 10vw">Action</td>
        </tr>
        <tr v-for="item in tabData" v-bind:key="item.id">
          <td v-for="tabItem in selectedTab.tabletabs" v-bind:key="tabItem.id">
            {{ GetResourceData(item, tabItem) }}
          </td>
          <td class="actions-button">
            <v-btn
              density="comfortable"
              icon="mdi-shield-search"
              variant="tonal"
              @click="OpenViewModal(item)"
            >
            </v-btn>
            <!--            <button @click="OpenViewModal(item)" class="btn btn-primary">-->
            <!--              <i class="bi bi-eye"></i>-->
            <!--            </button>-->
            <!--            <button @click="OpenEditModal(item)" class="btn btn-warning">-->
            <!--              <i class="bi bi-pencil-square"></i>-->
            <!--            </button>-->
            <!--            <button @click="OpenDeleteModal(item)" class="btn btn-danger">-->
            <!--              <i class="bi bi-trash"></i>-->
            <!--            </button>-->
          </td>
        </tr>
      </table>
      <div class="Statistic" v-else>
        <v-app class="d-flex flex-column pa-6" style="background: none">
          <v-slide-y-transition group>
            <div
              v-for="section in sections"
              :key="section.title"
              class="stat-section"
              :style="{
                background: section.bg,
                borderRadius: '16px',
                padding: '16px',
                marginBottom: '32px',
                color: 'white',
              }"
            >
              <v-card class="section-header" color="rgba(20, 20, 50, 0.7)" dark>
                <v-card-text class="text-h5">{{ section.icon }} {{ section.title }}</v-card-text>
              </v-card>

              <div class="stat-table">
                <template v-for="card in section.cards" :key="card.title">
                  <v-hover v-slot="{ isHovering, props }">
                    <v-card
                      v-bind="props"
                      :class="{ hovered: isHovering }"
                      color="rgba(30, 30, 128, 0.85)"
                      dark
                      width="300"
                      elevation="10"
                    >
                      <v-skeleton-loader
                        v-if="loading"
                        type="card"
                        height="200"
                        color="rgba(50,50,70,0.8)"
                        boilerplate
                      ></v-skeleton-loader>

                      <template v-else>
                        <v-card-text class="white--text">
                          <v-sheet color="rgba(0, 0, 0, .12)">
                            <v-sparkline
                              :model-value="card.data"
                              color="#4FC3F7"
                              line-width="4"
                              height="100"
                              stroke-linecap="round"
                            >
                              <template v-slot:label="card">
                                {{ card.value }}
                              </template>
                            </v-sparkline>
                          </v-sheet>
                        </v-card-text>

                        <v-card-text class="text-h6 font-weight-thin white--text">
                          {{ card.title }}
                        </v-card-text>
                      </template>
                    </v-card>
                  </v-hover>
                </template>
              </div>
            </div>
          </v-slide-y-transition>
        </v-app>
      </div>
    </div>

    <div v-if="selectedImageView" :style="'Z-index:' + (windowTop + 20)" class="image-viewer">
      <v-dialog v-model="selectedImageView" max-width="700">
        <v-card color="#1e1e2f" class="pa-4" rounded="lg">
          <v-card-title class="d-flex justify-space-between align-center text-white">
            <div class="d-flex align-center">
              <v-icon class="mr-2">mdi-magnify</v-icon>
            </div>
            <v-btn icon @click="CloseImageView">
              <i class="bi bi-x-lg"></i>
            </v-btn>
          </v-card-title>

          <v-card-text class="d-flex justify-center">
            <v-img
              :src="selectedImageView"
              max-height="400"
              max-width="600"
              class="rounded-lg"
            ></v-img>
          </v-card-text>

          <v-card-actions class="justify-center">
            <v-btn color="red darken-2" variant="tonal" @click="resetImage">
              <v-icon start>mdi-refresh</v-icon>
              Сбросить изображение
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>
    </div>
    <!--
/****************
 * DELETE MODEL *
 ****************/
 -->
    <div v-if="deleteData" class="deleteBack" :style="'z-index:' + windowTop + 60">
      <div class="modal-dialog CustModal" id="CustModal">
        <div class="modal-content" id="DID_NoId">
          <!--
        /*************************
        * DELETE HEADER *
        *************************/
-->

          <v-app style="width: 100%; height: auto">
            <v-app-bar window class="modal-header" style="position: relative">
              <h5 class="modal-title">
                <span
                  ><v-icon icon="mdi-trash-can-outline" /> Delete -> {{ deleteData.typeName }} ->
                  <strong class="Headerusername">{{
                    deleteData.login || deleteData.id
                  }}</strong></span
                >
              </h5>
              <v-btn color="black" elevation="3" icon @click="deleteData = null">
                <i class="bi bi-x-lg"></i>
              </v-btn>
            </v-app-bar>
          </v-app>

          <!--
        /*************************
        * DELETE USER TYPE BODY *
        *************************/
-->
          <div class="modal-body" v-if="deleteData.type == 'user'">
            <div class="user-info">
              <div>
                <v-avatar size="80">
                  <v-img
                    class="mx-auto"
                    height="300"
                    max-width="500"
                    :src="deleteData.avatar?.path ?? '/src/assets/users/default.png'"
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
              </div>
              <div class="user-details" style="padding-left: 10%">
                <div style="display: flex; justify-content: space-around">
                  <span>Ник: {{ deleteData.name }}</span>
                  <span style="color: brown">Роль: {{ deleteData.role.name }}</span>
                </div>
                <h5 style="display: flex; justify-content: center">{{ deleteData.rank.name }}</h5>
                <v-progress-linear
                  v-if="deleteData.progress"
                  color="light-green-darken-4"
                  height="15"
                  :model-value="
                    deleteData.progress.current_xp / (deleteData.progress.max_xp * 0.01)
                  "
                  striped
                >
                  <strong
                    >{{
                      Math.ceil(
                        deleteData.progress.current_xp / (deleteData.progress.max_xp * 0.01),
                      )
                    }}%</strong
                  >
                </v-progress-linear>
                <div style="text-align: center">
                  <span v-if="deleteData.progress"
                    >{{ deleteData.progress.current_xp }} / {{ deleteData.progress.max_xp }}</span
                  >
                  <span style="background-color: rgb(0 0 0 / 37%); padding: 2px" v-else>
                    Не имеет ранга
                  </span>
                </div>
              </div>
            </div>
            <div class="additional_info">
              <div class="email_container">
                <h5>
                  Email
                  <span v-if="deleteData.email_verified_at == null" class="NotVerified"
                    ><i class="bi bi-x" style="width: 1px"></i>not verified<i
                      class="bi bi-x"
                      style="width: 1px"
                    ></i></span
                  ><span v-else class="Verified"><i class="bi bi-check-lg"></i></span>
                </h5>
                {{ deleteData.email }}
              </div>
              <div>
                <h5>Created:</h5>
                {{ new Date(deleteData.created_at).toLocaleDateString() }}
              </div>
              <div>
                <h5>Updated:</h5>
                {{ new Date(deleteData.updated_at).toLocaleDateString() }}
              </div>
            </div>
            <hr />
            <h2 class="danger">Вы точно хотите удалить запись?</h2>
            <div class="actions">
              <button class="deleteBtn">Удалить</button>
              <button class="cancelBtn" @click="deleteData = null">Отмена</button>
            </div>
          </div>

          <!--
        /*************************
        * DELETE ALL TYPE BODY *
        *************************/
-->
          <v-table v-else fixed-header class="modal-body">
            <thead>
              <tr>
                <th class="text-left">Name</th>
                <th class="text-left">Values</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, index) in deleteData" :key="index">
                <td class="text-left">{{ index }}</td>
                <td class="text-left" v-if="index == 'creator'">{{ deleteData[index].login }}</td>
                <td class="text-left" v-else-if="index == 'forum'">{{ deleteData[index].name }}</td>
                <td class="text-left" v-else-if="index == 'text'">
                  <p
                    class="post-content"
                    v-for="(postText, postTextIndex) in deleteData[index].split(`\n`)"
                    v-bind:key="postTextIndex"
                  >
                    {{ postText }}
                  </p>
                </td>
                <td class="text-left" v-else>{{ deleteData[index] }}</td>
              </tr>
            </tbody>

            <hr />
            <h2 class="danger">Вы точно хотите удалить запись?</h2>
            <div class="actions">
              <button class="deleteBtn">Удалить</button>
              <button class="cancelBtn" @click="deleteData = null">Отмена</button>
            </div>
          </v-table>
        </div>
      </div>
    </div>

    <!--
      /***************
      * EDIT WINDOW *
      ***************/
-->
    <div
      v-for="(windowData, index) in editWindowsData"
      :key="index"
      class="modal-dialog CustModal"
      id="CustModal"
    >
      <div v-if="windowData != null" class="modal-content" :id="'EID_' + windowData.id + index">
        <!--
        /**************
        * EDIT HEADER *
        ***************/
        -->

        <v-app style="width: 100%; height: auto">
          <v-app-bar
            window
            class="modal-header"
            style="position: relative"
            @mousedown="onMouseDown"
          >
            <h5 class="modal-title">
              <v-menu transition="slide-y-transition">
                <template v-slot:activator="{ props }">
                  <v-btn icon="mdi-menu" variant="text" v-bind="props"></v-btn>
                </template>

                <v-list>
                  <v-list-item>
                    <v-list-item-title>
                      <v-btn
                        prepend-icon="mdi-magnify"
                        variant="text"
                        @click="SwitchToView(windowData)"
                      >
                        View
                      </v-btn>
                    </v-list-item-title>
                    <v-divider></v-divider>
                    <v-list-item-title>
                      <v-btn prepend-icon="mdi-square-edit-outline" variant="plain" disabled>
                        Edit
                      </v-btn>
                    </v-list-item-title>
                    <v-divider></v-divider>
                    <v-list-item-title>
                      <v-btn
                        prepend-icon="mdi-trash-can-outline"
                        variant="text"
                        @click="OpenDeleteModal(windowData)"
                      >
                        Delete
                      </v-btn>
                    </v-list-item-title>
                  </v-list-item>
                </v-list>
              </v-menu>
              <span
                ><v-icon icon="mdi-square-edit-outline" /> Edit -> {{ windowData.typeName }} ->
                <strong class="Headerusername">{{
                  windowData.login || windowData.id
                }}</strong></span
              >
            </h5>
            <v-btn color="black" elevation="3" icon @click="editWindowsData[index] = null">
              <i class="bi bi-x-lg"></i>
            </v-btn>
          </v-app-bar>
        </v-app>

        <!--
        /*************************
        * EDIT USER TYPE BODY *
        *************************/
-->
        <div class="modal-body" v-if="windowData.type == 'user'">
          <div class="user-info">
            <div>
              <v-avatar size="80">
                <v-img
                  class="mx-auto"
                  height="300"
                  max-width="500"
                  :src="windowData.avatar?.path ?? '/src/assets/users/default.png'"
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
            </div>
            <div style="padding-left: 10%; width: 80%">
              <div style="display: flex; justify-content: space-around; flex-direction: column">
                <div>
                  <v-text-field
                    :rules="rulesNickname"
                    hide-details="auto"
                    label="Nickname"
                    :model-value="windowData.name"
                  ></v-text-field>
                </div>
                <div>
                  <v-select
                    label="Role"
                    :model-value="windowData.role"
                    :items="rolesData"
                    item-title="name"
                    item-value="id"
                    :hint="`${windowData.role.name}, ${windowData.role.desc}`"
                  ></v-select>
                </div>
              </div>
              <h5 style="display: flex; justify-content: center">{{ windowData.rank.name }}</h5>
              <v-progress-linear
                v-if="windowData.progress"
                color="light-green-darken-4"
                height="15"
                :model-value="windowData.progress.current_xp / (windowData.progress.max_xp * 0.01)"
                striped
              >
                <strong
                  >{{
                    Math.ceil(windowData.progress.current_xp / (windowData.progress.max_xp * 0.01))
                  }}%</strong
                >
              </v-progress-linear>
              <div style="text-align: center">
                <span v-if="windowData.progress"
                  >{{ windowData.progress.current_xp }} / {{ windowData.progress.max_xp }}</span
                >
                <v-number-input
                  v-if="windowData.progress"
                  :reverse="false"
                  controlVariant="split"
                  :label="null"
                  :hideInput="false"
                  inset
                  variant="solo-filled"
                  :min="-2"
                  :max="windowData.progress.max_xp"
                  v-model="windowData.progress.current_xp"
                ></v-number-input>
                <span style="background-color: rgb(0 0 0 / 37%); padding: 2px" v-else>
                  Не имеет ранга
                </span>
              </div>
            </div>
          </div>
          <div class="additional_info">
            <div class="email_container" style="width: 70%">
              <h5>
                Email
                <span v-if="windowData.email_verified_at == null" class="NotVerified"
                  ><i class="bi bi-x" style="width: 1px"></i>Not verified<i
                    class="bi bi-x"
                    style="width: 1px"
                  ></i></span
                ><span v-else class="Verified"> Verified <i class="bi bi-check-lg"></i></span>
              </h5>
              <v-text-field
                :disabled="windowData.email_verified_at"
                v-model="windowData.email"
                hide-details="auto"
                label="Email"
              ></v-text-field>
            </div>
          </div>
          <div class="log-btn">
            <v-btn
              prepend-icon="mdi-table-edit"
              variant="outlined"
              @click="openLogs(windowData.id)"
            >
              Save Changes
            </v-btn>
          </div>
        </div>

        <!--
        /*************************
        * EDIT ALL TYPE BODY *
        *************************/
-->
        <div class="modal-body" v-else>
          <div v-for="(item, index) in windowData" :key="index">
            <div v-if="index == 'id'"></div>
            <div v-if="index == 'text'" class="edit-post-content">
              Сообщение:
              <br />
              <textarea v-model="windowData.text"></textarea>
            </div>
            <div v-if="index == 'status'">Status: {{ windowData[index] }}</div>
            <div v-if="index == 'creator'">
              Creator: <span class="user"> {{ windowData[index].name }} </span>
            </div>
            <div v-if="index == 'forum'">
              Форум: <span class="forum">{{ windowData[index].name }}</span>
            </div>
            <div v-if="index == 'reaction'">
              <div v-if="windowData[index]">
                Ответ на: <span class="msgReact"> {{ windowData[index].text }} </span>
              </div>
            </div>
            <div class="dates">
              <div v-if="index == 'created_at'">
                Создано: {{ NormalizeDate(windowData[index]) }}
              </div>
              <div v-if="index == 'updated_at'">
                Изменено: {{ NormalizeDate(windowData[index]) }}
              </div>
            </div>
          </div>
        </div>
        <div class="resize-handle" @mousedown="onResizeMouseDown('EID_' + windowData.id + index)">
          <i class="bi bi-textarea-resize"></i>
        </div>
      </div>
    </div>
    <!--

/***************
 * VIEW WINDOW *
 ***************/
    -->
    <div
      v-for="(windowData, index) in viewWindowsData"
      :key="index"
      class="modal-dialog CustModal"
      id="CustModal"
      @click="windowToTop"
    >
      <div v-if="windowData != null" class="modal-content" :id="'VID_' + windowData.id + index">
        <!--
        /**************
        * VIEW HEADER *
        **************/
-->
        <v-app style="width: 100%; height: auto">
          <v-app-bar
            window
            class="modal-header"
            style="position: relative"
            @mousedown="onMouseDown"
          >
            <h5 class="modal-title">
              <v-menu transition="slide-y-transition">
                <template v-slot:activator="{ props }">
                  <v-btn icon="mdi-menu" variant="text" v-bind="props"></v-btn>
                </template>

                <v-list>
                  <v-list-item>
                    <v-list-item-title>
                      <v-btn prepend-icon="mdi-magnify" variant="plain" disabled> View </v-btn>
                    </v-list-item-title>
                    <v-divider></v-divider>
                    <v-list-item-title>
                      <v-btn
                        prepend-icon="mdi-square-edit-outline"
                        variant="text"
                        @click="OpenEditModal(windowData)"
                      >
                        Edit
                      </v-btn>
                    </v-list-item-title>
                    <v-divider></v-divider>
                    <v-list-item-title>
                      <v-btn
                        prepend-icon="mdi-trash-can-outline"
                        variant="text"
                        @click="OpenDeleteModal(windowData)"
                      >
                        Delete
                      </v-btn>
                    </v-list-item-title>
                  </v-list-item>
                </v-list>
              </v-menu>
              <span
                ><v-icon icon="mdi-magnify" /> View -> {{ windowData.typeName }} ->
                <strong class="Headerusername">{{
                  windowData.login || windowData.id
                }}</strong></span
              >
            </h5>
            <v-btn color="black" elevation="3" icon @click="viewWindowsData[index] = null">
              <i class="bi bi-x-lg"></i>
            </v-btn>
          </v-app-bar>
        </v-app>

        <!--
        /*************************
        * VIEW USER TYPE BODY *
        *************************/
-->
        <div class="modal-body" v-if="windowData.type == 'user'">
          <div class="user-info">
            <div>
              <v-avatar size="80">
                <v-img
                  class="mx-auto"
                  height="300"
                  max-width="500"
                  :src="windowData.avatar?.path ?? '/src/assets/users/default.png'"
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
            </div>
            <div class="user-details" style="padding-left: 10%">
              <div style="display: flex; justify-content: space-around">
                <span>Ник: {{ windowData.name }}</span>
                <span style="color: brown">Роль: {{ windowData.role.name }}</span>
              </div>
              <h5 style="display: flex; justify-content: center">{{ windowData.rank.name }}</h5>
              <v-progress-linear
                v-if="windowData.progress"
                color="light-green-darken-4"
                height="15"
                :model-value="windowData.progress.current_xp / (windowData.progress.max_xp * 0.01)"
                striped
              >
                <strong
                  >{{
                    Math.ceil(windowData.progress.current_xp / (windowData.progress.max_xp * 0.01))
                  }}%</strong
                >
              </v-progress-linear>
              <div style="text-align: center">
                <span v-if="windowData.progress"
                  >{{ windowData.progress.current_xp }} / {{ windowData.progress.max_xp }}</span
                >
                <span style="background-color: rgb(0 0 0 / 37%); padding: 2px" v-else>
                  Не имеет ранга
                </span>
              </div>
            </div>
          </div>
          <div class="additional_info">
            <div class="email_container">
              <h5>
                Email
                <span v-if="windowData.email_verified_at == null" class="NotVerified"
                  ><i class="bi bi-x" style="width: 1px"></i>not verified<i
                    class="bi bi-x"
                    style="width: 1px"
                  ></i></span
                ><span v-else class="Verified"><i class="bi bi-check-lg"></i></span>
              </h5>
              {{ windowData.email }}
            </div>
            <div>
              <h5>Created:</h5>
              {{ new Date(windowData.created_at).toLocaleDateString() }}
            </div>
            <div>
              <h5>Updated:</h5>
              {{ new Date(windowData.updated_at).toLocaleDateString() }}
            </div>
          </div>
          <div class="log-btn">
            <v-btn
              prepend-icon="mdi-archive-eye"
              variant="outlined"
              @click="openLogs(windowData.id)"
            >
              See logs
            </v-btn>
          </div>
        </div>

        <!--
        /*************************
        * VIEW ALL TYPE BODY *
        *************************/
  -->
        <!--        <div class="modal-body" v-else>-->

        <v-table v-else fixed-header class="modal-body">
          <thead>
            <tr>
              <th class="text-left">Name</th>
              <th class="text-left">Values</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, index) in windowData" :key="index">
              <td class="text-left">{{ index }}</td>
              <td class="text-left" v-if="index == 'creator'">{{ windowData[index].login }}</td>
              <td class="text-left" v-else-if="index == 'forum'">{{ windowData[index].name }}</td>
              <td class="text-left" v-else-if="index == 'text'">
                <p
                  class="post-content"
                  v-for="(postText, postTextIndex) in windowData[index].split(`\n`)"
                  v-bind:key="postTextIndex"
                >
                  {{ postText }}
                </p>
              </td>
              <td class="text-left" v-else>{{ windowData[index] }}</td>
            </tr>
          </tbody>
        </v-table>

        <div class="resize-handle" @mousedown="onResizeMouseDown('VID_' + windowData.id + index)">
          <i class="bi bi-textarea-resize"></i>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { useDevStore } from '@/stores/dev'
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'

const authStore = useAuthStore()
const userVerified = ref(false)
const router = useRouter()
const devStore = useDevStore()
const tabData = ref([])
const selectedTab = ref({})
const isDragging = ref(false)
const offset = ref({ x: 0, y: 0 })
const viewWindowsData = ref([])
const editWindowsData = ref([])
const windowTop = ref(10)
const rolesData = ref()
const selectedImageView = ref()
const deleteData = ref()
const draggableEl = ref()
const looptimerSearch = ref()

const tabs = [
  {
    name: 'Users',
    path: '/statistic/users',
    type: 'user',
    tabletabs: [
      {
        name: 'User',
        resource: 'name',
      },
      {
        name: 'Login',
        resource: 'login',
      },
      {
        name: 'Email',
        resource: 'email',
      },
      {
        name: 'Role',
        resource: 'role.name',
      },
    ],
  },
  {
    name: 'Messages',
    path: '/statistic/messages',
    type: 'all',
    tabletabs: [
      {
        name: 'Text',
        resource: 'text',
      },
      {
        name: 'Status',
        resource: 'status',
      },
      {
        name: 'Creator',
        resource: 'creator.login',
      },
    ],
  },
]

const delay = (ms) => new Promise((res) => setTimeout(res, ms))

const OpenDeleteModal = (item) => {
  deleteData.value = item
}

const NormalizeDate = (date) => {
  return new Date(date).toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const CloseImageView = () => {
  selectedImageView.value = null
}

const windowToTop = (event) => {
  const modal = event.target.closest('.CustModal')
  if (modal) {
    modal.style.zIndex = windowTop.value + 1
    windowTop.value += 1
  }
}

const GetResourceData = (item, tabItem) => {
  if (tabItem.resource.split('.').length == 1) {
    if (!item[tabItem.resource]) {
      return 'Загрузка...'
    }
    return item[tabItem.resource].length > 110
      ? item[tabItem.resource].slice(0, 110) + '...'
      : item[tabItem.resource]
  } else if (tabItem.resource.split('.').length > 1) {
    let resource = item
    tabItem.resource.split('.').forEach((resourceName) => {
      if (resource) {
        resource = resource[resourceName]
      } else {
        resource = 'Загрузка...'
      }
    })
    resource = resource.length > 20 ? resource.slice(0, 20) + '...' : resource
    return resource
  } else {
    return null
  }
}

const SelectImageView = (avatar) => {
  if (avatar != null) {
    selectedImageView.value = avatar.path
  } else {
    selectedImageView.value = '/src/assets/users/default.png'
  }
}

const FetchData = async (tab, path) => {
  selectedTab.value = tab
  const response = await fetch(devStore.host + tab.path, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${authStore.token}`,
    },
  })
  const data = await response.json()
  tabData.value = data.data.map((item) => item)
}

const adminCheck = async () => {
  userVerified.value = true

  try {
    const response = await fetch(devStore.host + '/admin/check', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${authStore.token}`,
      },
    })
    const data = await response.json()
    console.log(data.status)

    // if (data.status === '200') {
    userVerified.value = true
    // } else {
    //   router.push('/')
    // }
  } catch (error) {
    console.error('Ошибка при проверке администратора:', error)
    // router.push('/')
  }
}

const rolesFetch = async () => {
  try {
    const response = await fetch(devStore.host + '/roles', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${authStore.token}`,
      },
    })
    const data = await response.json()
    rolesData.value = data.data
  } catch (error) {
    console.error('Ошибка при получении ролей:', error)
  }
}

const OpenEditModal = (item) => {
  editWindowsData.value.push(item)
}

const SwitchToView = (item) => {
  item.type = selectedTab.value.type
  item.typeName = selectedTab.value.name
  viewWindowsData.value.push(item)
}

const OpenViewModal = (item) => {
  item.type = selectedTab.value.type
  item.typeName = selectedTab.value.name
  viewWindowsData.value.push(item)
}

const DragEvent = (event) => {
  if (isDragging.value) {
    const modal = draggableEl.value
    if (modal) {
      modal.style.left = `${event.clientX - offset.value.x}px`
      modal.style.top = `${event.clientY - offset.value.y}px`
    }
  }
}

const onMouseDown = (event) => {
  isDragging.value = true
  const modal = event.target.closest('.CustModal')
  draggableEl.value = modal
  modal.style.zIndex = windowTop.value + 50
  offset.value.x = event.clientX - modal.getBoundingClientRect().left
  offset.value.y = event.clientY - modal.getBoundingClientRect().top

  document.addEventListener('mousemove', DragEvent)
  document.addEventListener('mouseup', onMouseUp)
}

const onMouseUp = (event) => {
  const modal = draggableEl.value
  modal.style.zIndex = windowTop.value + 1
  isDragging.value = false
  windowTop.value = windowTop.value + 1
  document.removeEventListener('mousemove', DragEvent)
  document.removeEventListener('mouseup', onMouseUp)
}

const onResizeMouseDown = (index) => {
  const modal = document.querySelector('#' + index)
  const startX = event.clientX
  const startY = event.clientY
  const startWidth = modal.offsetWidth
  const startHeight = modal.offsetHeight

  const onMouseMove = (event) => {
    const newWidth = startWidth + (event.clientX - startX)
    const newHeight = startHeight + (event.clientY - startY)
    modal.style.width = `${newWidth}px`
    modal.style.height = `${newHeight}px`
  }

  const onMouseUp = () => {
    document.removeEventListener('mousemove', onMouseMove)
    document.removeEventListener('mouseup', onMouseUp)
  }

  document.addEventListener('mousemove', onMouseMove)
  document.addEventListener('mouseup', onMouseUp)
}

const openLogs = (id) => {
  window.open(`admin/logs/${id}`, '', `width=500,height=500`)
}

onMounted(async () => {
  await adminCheck()
  rolesFetch()
})

const loading = ref(false)

// Данные и секции
const activityDay = [10, 20, 30, 25, 40, 35, 50]
const activityWeek = [50, 40, 60, 70, 90, 80, 100]
const missionsCompleted = [1, 5, 3, 6, 8, 7]
const clonesPromoted = [2, 4, 3, 5, 7]
const battleDroidsDestroyed = [5, 10, 15, 20, 25]
const activeBattalion = [10, 15, 20, 25, 30]

const sections = [
  {
    title: 'Активность',
    icon: '📊',
    bg: 'linear-gradient(135deg, #1a1a3d, #2a2a6e)',
    cards: [
      { title: 'Активность за 24h', data: activityDay },
      { title: 'Активность за 1week', data: activityWeek },
      { title: 'Время сессии AVG()', data: activityDay },
    ],
  },
  {
    title: 'Пользователи',
    icon: '',
    bg: 'linear-gradient(135deg, #262626, #4343a1)',
    cards: [
      { title: 'New users', data: activityDay },
      { title: 'Most Active user', data: activityDay },
    ],
  },
  {
    title: 'Форум',
    icon: '🗨️',
    bg: 'linear-gradient(135deg, #1e1e1e, #3e3e8a)',
    cards: [
      { title: 'Most viewed forum', data: activityDay },
      { title: 'Most Actived forum', data: activityDay },
    ],
  },
  {
    title: 'Лор / Ивенты',
    icon: '⚔️',
    bg: 'linear-gradient(135deg, #2a1d1d, #5e3b3b)',
    cards: [
      { title: 'Completed Missions', data: missionsCompleted },
      { title: 'Clone Promotions', data: clonesPromoted },
      { title: 'Droids Destroyed', data: battleDroidsDestroyed },
      { title: 'Most Active Battalion', data: activeBattalion },
    ],
  },
]

const rulesNickname = [
  (value) => (value || '').length >= 3 || 'Min 3 characters',
  (value) => (value || '').length <= 25 || 'Max 25 characters',
]
</script>

<style scoped>
:deep(.v-application__wrap) {
  min-height: fit-content;
}

.admin-page {
  min-height: 90vh;
  display: flex;
  justify-content: space-between;
  user-select: none;
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
}

.CustModal {
  position: absolute;
  top: 50;
  left: 50;
  align-items: center;
  z-index: 15;
}
.modal-body {
  overflow-x: scroll;
  border: 1px solid black;
  padding: 0 10px 0 10px;
  width: -webkit-fill-available;
  height: -webkit-fill-available;
  color: white;
  background: #0a0a0a;
}

.modal-dialog {
  border-top-left-radius: 5px;
  border-top-right-radius: 5px;
  background-color: white;
}
.modal-content {
  align-items: center;
  height: -webkit-fill-available;
  width: 380px;
  height: 310px;
  min-width: 380px;
  min-height: 310px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-self: stretch;
  background: linear-gradient(180deg, #2d3e50, #1c2530 160%);
  border-top-left-radius: 5px;
  border-top-right-radius: 5px;
  cursor: move;
}

.Headerusername {
  color: black;
}
.window-close {
  width: 8%;
  background-color: maroon;
  border: maroon 2px solid;
}

.user-info {
  display: flex;
  align-items: flex-start;
  margin-top: 5%;
}

.user-avatar {
  margin-right: 15px;
}
.edit-avatar {
  transition-duration: 300ms;
}
.edit-avatar:hover {
  cursor: pointer;
}
.edit-avatar:hover img {
  filter: blur(2px) brightness(0.5);
}
.edit-avatar i {
  opacity: 0;
  transition: opacity 0.3s;
}

.edit-avatar:hover i {
  opacity: 1;
}

.user-details {
  width: -webkit-fill-available;
}

.user-avatar img {
  width: 100px;
  height: 100px;
  border-radius: 50%;
}

.progress {
  width: -webkit-fill-available;
  height: 20px;
  margin: 10px 0;
}

.progress-bar {
  background-color: green;
}

.NotVerified {
  font-size: 15px;
  color: red;
}
.Verified {
  font-size: 15px;
  color: green;
}
.additional_info {
  margin-top: 2%;
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  justify-content: space-around;
}

.resize-handle {
  height: 17px;
  cursor: nwse-resize;
  position: absolute;
  bottom: 0;
  right: 0;
}

.actions-buttons {
  margin-top: 5%;
  text-align: center;
}

.hover-active {
  color: white;
  position: absolute;
  top: 25%;
  left: 14%;
  opacity: 0;
}

.image-viewer {
  position: fixed;
  display: flex;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.7);
  text-align: center;
  align-items: center;
  justify-content: center;
}
.image-viewer img {
  position: relative;
}
.image-viewer .modal-body {
  background-color: white;
}
.image-viewer .modal-header {
  cursor: default;
}
.resetBtn button {
  background-color: #007bff;
  color: white;
  padding: 10px 20px;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  font-size: 16px;
  transition: background-color 0.2s;
  margin-top: 4%;
}

.resetBtn button:hover {
  background-color: #0056b3;
}

.deleteBack {
  position: fixed;
  display: flex;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.7);
  text-align: center;
  align-items: center;
  justify-content: center;
}

.deleteBack .modal-header {
  cursor: default;
}

.danger {
  color: red;
  font-size: 1.5em;
  margin-bottom: 20px;
  text-align: center;
}

.actions {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-bottom: 5%;
}

.deleteBtn {
  background-color: red;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 5px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.deleteBtn:hover {
  background-color: darkred;
}

.cancelBtn {
  background-color: gray;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 5px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.cancelBtn:hover {
  background-color: darkgray;
}

.navigation-menu {
  background-color: #1c1c2e;
  padding: 1rem;
  border-radius: 12px;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.5);
  width: fit-content;
}

.navigation-menu ul {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  align-items: stretch;
}

.navigation-menu li {
  color: #ccc;
  background-color: #2a2a40;
  padding: 0.6rem 1rem;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  text-align: center;
  justify-content: center;
}

.navigation-menu li:hover {
  background-color: #3a3a55;
  color: #fff;
  transform: translateY(-2px);
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.3);
}

.navigation-menu li .active {
  background-color: #1976d2;
  color: #fff;
}

.navigation-menu li i {
  font-size: 1.2rem;
}

.content {
  width: 90%;
}

table {
  width: 90%;
  margin: 5%;
  border-collapse: collapse;
  margin-top: 20px;
}

td {
  padding: 5px;
  border: 1px solid #ddd;
  text-align: left;
}

td:last-child {
  text-align: center;
}

.btn {
  padding: 8px 12px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.btn-warning {
  background-color: orange; /* Warning button color */
  color: white; /* White text color */
}

.btn-warning:hover {
  background-color: darkorange; /* Darker orange on hover */
}

.btn-primary {
  background-color: blue; /* Primary button color */
  color: white; /* White text color */
}

.btn-primary:hover {
  background-color: darkblue; /* Darker blue on hover */
}

.btn-danger {
  background-color: red; /* Danger button color */
  color: white; /* White text color */
}

.btn-danger:hover {
  background-color: darkred; /* Darker red on hover */
}

table .actions-button {
  display: flex;
  justify-content: space-evenly;
}

.modal-title {
  padding-left: 1%;
}

.post-content {
  padding: 15px;
  margin: 10px 0;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
  font-size: 1em;
  line-height: 1.5;
}

.post-content p {
  margin: 0;
  padding: 5px 0;
}

.post-content h6 {
  font-weight: bold;
  margin-bottom: 10px;
  color: #333;
}

.edit-post-content {
  background-color: #f0f8ff;
  border: 1px solid #b0c4de;
  border-radius: 5px;
  padding: 15px;
  margin: 10px 0;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
  font-size: 1em;
  line-height: 1.5;
}

.edit-post-content h6 {
  font-weight: bold;
  margin-bottom: 10px;
  color: #333;
}

.edit-post-content textarea {
  width: 100%;
  height: 100px;
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  resize: vertical;
  font-size: 1em;
  line-height: 1.5;
}

.edit-post-content textarea:focus {
  border-color: #007bff;
  outline: none;
}

.log-btn {
  margin-top: 5%;
  display: flex;
  justify-content: center;
}

.closer {
  width: 50px;
}

.closer > .point-buttons {
  display: none;
}

.closer:hover .point {
  display: none;
}

.closer:hover > .point-buttons {
  display: flex;
}

table {
  border-collapse: separate;
  border-spacing: 0;
}

td {
  border: solid 1px #000000;
  border-style: none solid solid none;
  padding: 5px;
}

tr:first-child td:first-child {
  border-top-left-radius: 10px;
  border-top-color: blueviolet;
  border-left-color: blueviolet;
}
tr:first-child td:last-child {
  border-top-right-radius: 10px;
  border-top-color: blueviolet;
  border-right-color: blueviolet;
}

tr:last-child td:first-child {
  border-bottom-left-radius: 10px;
  border-bottom-color: blueviolet;
  border-left-color: blueviolet;
}
tr:last-child td:last-child {
  border-bottom-right-radius: 10px;
  border-bottom-color: blueviolet;
  border-right-color: blueviolet;
}

tr td:first-child {
  border-left-color: blueviolet;
}

tr td:last-child {
  border-right-color: blueviolet;
}

tr:last-child td {
  border-bottom: 1px blueviolet solid;
}

tr:first-child td {
  border-top-style: solid;
  border-top: blueviolet 1px solid;
  border-bottom: gray 1px solid;
}
tr td:first-child {
  border-left-style: solid;
}

.point {
  width: 10px;
  height: 10px;
  background-color: gray;
}

.Statistic div {
  height: fit-content;
}

.stat-table div {
  margin: 1vh;
}

.stat-table {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-top: 16px;
}
.hovered {
  transform: translateY(-5px) scale(1.02);
  transition: 0.3s ease;
}
.section-header {
  border-radius: 12px;
  margin-bottom: 16px;
}
.white--text {
  color: #fff !important;
}

div.stat-table div:nth-child(2) {
  padding: 0;
  margin: 0;
}

.v-card-text {
  color: white;
}

:deep(.modal-content .v-toolbar__content) {
  display: flex;
  justify-content: space-between;
  height: fit-content !important;
}
:deep(.v-application) {
  background-color: rgba(0, 0, 0, 0);
}

:deep(.v-table.v-table--fixed-header > .v-table__wrapper > table > thead > tr > th) {
  background-color: black !important;
}
</style>
