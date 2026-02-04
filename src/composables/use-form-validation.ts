import type { ValidationSchema } from '@/utils/types'
import { computed, ref, unref, type MaybeRef } from 'vue'

export function useFormValidation<T extends Record<string, any>>(
  form: MaybeRef<T>,
  schema: ValidationSchema<T>,
) {
  type ErrorObject = Record<keyof T, string | null>

  // Реактивный объект, хранящий данные об ошибках
  const errors = ref<ErrorObject>({} as ErrorObject)

  const formData = computed(() => unref(form))

  // Проверяем валидная ли форма
  const isValid = computed(() => {
    // Если в объекте с ошибками есть хотя бы одна ошибка - форма не валидна
    if (Object.values(errors.value).some(Boolean)) return false

    for (const field of Object.keys(schema) as Array<keyof T>) {
      const rules = schema[field]?.getRules()
      if (!rules) continue

      // Проходимся по полям, не добавляя ошибки в объект errors, чтобы при инициализации формы не подсвечивались ошибки
      for (const rule of rules) {
        const error = rule(formData.value[field])
        if (error) return false
      }
    }

    return true
  })

  // Проверка одного конкретного поля
  const validateField = (fieldName: keyof T): boolean => {
    const rules = schema[fieldName]?.getRules()

    if (!rules) {
      errors.value[fieldName] = null
      return true
    }

    // Проходимся по правилам и проверяем поле
    for (const rule of rules) {
      const error = rule(formData.value[fieldName])
      // Останавливаем проверку, если нашли хотя бы одну ошибку
      if (error) {
        errors.value[fieldName] = error
        return false
      }
    }

    errors.value[fieldName] = null
    return true
  }

  // Проверка всех полей разом
  const validateAll = () => {
    Object.keys(schema).forEach(validateField)

    return isValid.value
  }

  // Очищаем объект errors и форму
  const reset = () => {
    errors.value = {}
    Object.assign(form, Object.fromEntries(Object.keys(form).map((key) => [key, null])) as T)
  }

  return {
    errors,
    isValid,
    validateField,
    validateAll,
    reset,
  }
}
