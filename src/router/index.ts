import FirstTask from '@/views/first-task.vue'
import SecondTask from '@/views/second-task.vue'
import { createRouter, createWebHashHistory } from 'vue-router'

const routes = [
  { path: '/', name: 'first', component: FirstTask, meta: { title: 'Валидация формы' } },
  { path: '/second', name: 'second', component: SecondTask, meta: { title: 'Обращение к API' } },
]
const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

router.afterEach((to) => {
  document.title = to.meta.title as string ?? 'Тестовое задание'
})

export default router