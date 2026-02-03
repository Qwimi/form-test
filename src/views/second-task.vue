<template>
  <n-grid cols="2" x-gap="24" class="container">
    <n-gi>
      <n-card vertical size="large">
        <n-space vertical>
          <div>
            <n-text strong>Адрес запроса</n-text>
            <n-input v-model:value="url" placeholder="https://api.example.com" />
          </div>

          <div>
            <n-text strong>Метод запроса</n-text>
            <n-select v-model:value="method" :options="methodOptions" />
          </div>

          <div>
            <n-text strong>Заголовки запроса</n-text>
            <Vue3JsonEditor v-model="headers" @json-change="onHeadersChange" />
          </div>

          <div>
            <n-text strong>Тело запроса</n-text>
            <Vue3JsonEditor v-model="body" @json-change="onBodyChange" />

          </div>

          <div>
            <n-text strong>Файл в теле запроса</n-text>
            <n-upload :max="1" @update:file-list="handleFileChange" :default-upload="false">
              <n-button>Выбрать файл</n-button>
            </n-upload>
          </div>

          <n-flex>
            <n-button type="primary" :loading="status === 'pending'" @click="send">
              Отправить запрос
            </n-button>
            <n-button @click="handleReset">
              Очистить
            </n-button>
          </n-flex>
        </n-space>
      </n-card>
    </n-gi>

    <n-gi>
      <n-card title="Результат">
        <n-space vertical>
          <n-tag :type="statusType">Статус: {{ status }}</n-tag>
          <n-text strong>Ответ</n-text>
          <pre style="background: #f4f4f4; padding: 10px; border-radius: 4px;">
            {{ data }}
          </pre>

          <n-alert v-if="error" type="error" title="Ошибка">
            {{ error }}
          </n-alert>
        </n-space>
      </n-card>
    </n-gi>
  </n-grid>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useApiRequest } from '@/composables/use-api-request'
import { Vue3JsonEditor } from 'vue3-json-editor'
import type { ApiMethod } from '@/utils/types'
import type { UploadFileInfo } from 'naive-ui'

const url = ref('https://jsonplaceholder.typicode.com/todos/1')
const method = ref<ApiMethod>('post')
const headers = ref<Record<string, string>>({})
const body = ref<Record<string, any>>({})
const selectedFile = ref<File | null>(null)

const payload = computed(() => ({ ...body.value, file: selectedFile.value }))

const { data, error, status, execute, reset } = useApiRequest(
  url,
  method,
  headers,
  payload
)

const methodOptions = [
  { label: 'GET', value: 'get' },
  { label: 'POST', value: 'post' },
  { label: 'PUT', value: 'put' },
  { label: 'PATCH', value: 'patch' },
  { label: 'DELETE', value: 'delete' },
]

const handleFileChange = (fileList: UploadFileInfo[]) => {
  if (fileList.length > 0 && fileList[0]?.file) {
    selectedFile.value = fileList[0].file
  } else {
    selectedFile.value = null
  }
}

const send = () => {
  if (!url.value) return
  execute()
}

const handleReset = () => {
  reset()
  body.value = {}
  selectedFile.value = null
}

const onHeadersChange = (newHeaders: Record<string, string>) => {
  headers.value = newHeaders
}

const onBodyChange = (newBody: Record<string, any>) => {
  body.value = newBody
}

const statusType = computed(() => {
  if (status.value === 'success') return 'success'
  if (status.value === 'error') return 'error'
  return 'info'
})
</script>