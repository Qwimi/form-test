import { computed, ref, unref, type Ref } from 'vue'
import type { ApiMethod } from '@/utils/types'

export function useApiRequest<T = unknown>(
    url: Ref<string>,
    method: Ref<ApiMethod>,
    headers?: Ref<Record<string, string>>,
    body?: Ref<Record<string, any>>
) {
    const data = ref<T | null>(null)
    const error = ref<unknown>(null)
    const status = ref<'idle' | 'pending' | 'success' | 'error'>('idle')
    const isLoading = computed(() => status.value === 'pending')
    const isSuccess = computed(() => status.value === 'success')
    const isError = computed(() => status.value === 'error')

    const methodsWithBody = ['post', 'put', 'patch']

    const hasFiles = (obj: any): boolean => {
        if (!obj || typeof obj !== 'object') return false
        return Object.values(obj).some(value =>
            value instanceof File ||
            value instanceof Blob ||
            (Array.isArray(value) && value.some(item => item instanceof File))
        )
    }

    const execute = async () => {
        status.value = 'pending'
        error.value = null
        data.value = null
        const unrefBody = unref(body)
        const containsFiles = hasFiles(unrefBody)
        const finalBody = ref<BodyInit | undefined>(undefined)

        if (containsFiles) {
            const formData = new FormData()
            Object.entries(unrefBody ?? {}).forEach(([key, value]) => {
                if (Array.isArray(value)) {
                    value.forEach(item => formData.append(key, item))
                } else {
                    formData.append(key, value)
                }
            })
            finalBody.value = formData
        } else {
            finalBody.value = JSON.stringify(unrefBody)
        }

        try {
            const response = await fetch(unref(url), {
                method: unref(method),
                headers: unref(headers),
                body: methodsWithBody.includes(unref(method)) ? unref(finalBody) : undefined
            })

            if (!response.ok) {
                throw new Error(String(response.status))
            }

            data.value = await response.json()
            status.value = 'success'
        } catch (err) {
            error.value = err
            status.value = 'error'
        }
    }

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
        reset
    }
}
