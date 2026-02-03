import type { ValidationSchema } from '@/utils/types'
import { computed, ref } from 'vue'

export function useFormValidation<T extends Record<string, any>>(
    formData: T,
    schema: ValidationSchema<T>
) {
    type errorObject = Record<keyof T, string | null>

    const errors = ref<errorObject>({} as errorObject)


    const isValid = computed(() => {
        if (Object.values(errors).some(Boolean)) return false


        for (const field of Object.keys(schema) as Array<keyof T>) {
            const rules = schema[field]?.getRules()
            if (!rules) continue


            for (const rule of rules) {
                const error = rule(formData[field])
                if (error) return false
            }
        }

        return true
    })


    const validateField = (field: keyof T): boolean => {
        const rules = schema[field]?.getRules()

        if (!rules) {
            errors.value[field] = null
            return true
        }

        for (const rule of rules) {
            const error = rule(formData[field])
            if (error) {
                errors.value[field] = error
                return false
            }
        }

        errors.value[field] = null
        return true
    }

    const validateAll = (): boolean => {
        let valid = true

        for (const field of Object.keys(schema) as Array<keyof T>) {
            if (!validateField(field)) {
                valid = false
            }
        }

        return valid
    }

    const reset = () => {
        errors.value = {}
        Object.assign(
            formData,
            Object.fromEntries(
                Object.keys(formData).map(key => [key, null])
            ) as T
        )
    }

    return {
        errors,
        isValid,
        validateField,
        validateAll,
        reset
    }
}
