import FirstTask from '@/views/first-task.vue'
import SecondTask from '@/views/second-task.vue'
import { createRouter, createWebHashHistory } from 'vue-router'

const routes = [
    { path: '/', name: 'first', component: FirstTask },
    { path: '/second', name: 'second', component: SecondTask },
]
const router = createRouter({
    history: createWebHashHistory(),
    routes,
})

export default router
