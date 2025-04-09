<script setup>
defineProps(['title', 'data'])
</script>

<template>
  <v-card class="mx-auto text-center" color="rgba(30, 30, 128)" dark width="350">
    <v-card-text>
      <v-sheet color="rgba(0, 0, 0, .15)">
        <v-sparkline
          :model-value="data"
          color="rgba(255, 255, 255, 1)"
          height="80"
          padding="16"
          stroke-linecap="round"
        >
          <template>
            {{ data }}
          </template>
        </v-sparkline>
      </v-sheet>
    </v-card-text>
    <v-card-text>
      <div class="text-h6 font-weight-thin">{{ title }}</div>
    </v-card-text>
  </v-card>
</template>

<style scoped></style>
