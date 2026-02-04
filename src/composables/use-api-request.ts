import { computed, ref, unref, type MaybeRef } from 'vue'
import type { ApiMethod } from '@/utils/types'
import { convertToFormData, hasFiles } from '@/utils/api-body-preparer'

export function useApiRequest<T = unknown>(
  url: MaybeRef<string>,
  method: MaybeRef<ApiMethod>,
  headers?: MaybeRef<Record<string, string>>,
  body?: MaybeRef<Record<string, any>>,
) {
  //   Реактивные данные запроса
  const data = ref<T | null>(null)
  const error = ref<unknown>(null)
  const status = ref<'idle' | 'pending' | 'success' | 'error'>('idle')
  //   Реактивные флаги состояний запроса
  const isLoading = computed(() => status.value === 'pending')
  const isSuccess = computed(() => status.value === 'success')
  const isError = computed(() => status.value === 'error')

  //   Методы запросов, с которыми можно отправлять body
  const methodsWithBody = ['post', 'put', 'patch']

  const execute = async () => {
    // Очищаем ошибки и данные предыдущего запроса
    status.value = 'pending'
    error.value = null
    data.value = null

    // Конвертируем body либо в json, либо в formData, в зависимости от наличия файла внутри body
    const unrefBody = unref(body) ?? {}
    const finalBody = hasFiles(unrefBody) ? convertToFormData(unrefBody) : JSON.stringify(unrefBody)

    try {
      // Вставляем в запрос наши метод, заголовки и тело запроса
      const response = await fetch(unref(url), {
        method: unref(method),
        headers: unref(headers),
        body: methodsWithBody.includes(unref(method)) ? unref(finalBody) : undefined,
      })

      //  Если запрос выполнился, но нам пришел статус с ошибкой - выкидываем ошибку, для попадания в блок catch
      if (!response.ok) {
        throw new Error(String(response.status))
      }

      // Если не получили ошибку - получаем ответ и меняем статус на success
      data.value = await response.json()
      status.value = 'success'
    } catch (err) {
      // Сохраняем ошибку и меняем статус на error
      error.value = err
      status.value = 'error'
    }
  }

  // Полностью очищаем данные о предыдущих запросах(ответ, ошибка, статус)
  const reset = () => {
    data.value = null
    error.value = null
    status.value = 'idle'
  }

  return {
    data,
    error,
    status,
    isLoading,
    isSuccess,
    isError,
    execute,
    reset,
  }
}
