<template>
  <n-layout-header class="container">
    <n-menu
      :options="menuOptions"
      mode="horizontal"
      :value="currentPage"
      @update:value="onMenuSelect"
    />
  </n-layout-header>
  <Transition name="fade" mode="out-in">
    <RouterView v-slot="{ Component }">
      <component :is="Component" />
    </RouterView>
  </Transition>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const menuOptions = [
  { label: '1 задание', key: '/' },
  { label: '2 задание', key: '/second' },
]

const router = useRouter()
const route = useRoute()

const currentPage = ref(route.path)

function onMenuSelect(key: string) {
  router.push(key)
  currentPage.value = key
}
</script>

<style>
.container {
  padding-inline: 40px;
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  box-sizing: border-box;
}

pre {
  background: #282a36;
  color: #f8f8f2;
  padding: 20px;
  border-radius: 8px;
  font-family: 'Fira Code', monospace;
  line-height: 1.6;
  overflow: auto;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.5s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
