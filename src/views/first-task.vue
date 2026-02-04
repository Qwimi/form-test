<template>
  <n-grid cols="2" x-gap="24" class="container">
    <n-gi>
      <n-card>
        <n-space vertical>
          <div v-for="field in fields" :key="field.key">
            <n-text strong>{{ field.label }}</n-text>

            <component
              :is="field.component"
              v-model:value="values[field.key]"
              @update:value="validateField(field.key)"
              :status="
                errors[field.key] ? 'error' : errors[field.key] === null ? 'success' : undefined
              "
            />

            <n-text type="error" v-if="errors[field.key]">
              {{ errors[field.key] }}
            </n-text>
          </div>

          <n-alert type="info" :show-icon="false">
            Форма валидна: <b>{{ isValid }}</b>
          </n-alert>

          <n-flex>
            <n-button type="primary" @click="validateAll"> Проверить форму </n-button>

            <n-button @click="reset"> Очистить форму </n-button>
          </n-flex>
        </n-space>
      </n-card>
    </n-gi>

    <n-gi>
      <n-card>
        <n-space vertical>
          <div>
            <n-text strong>Значения полей</n-text>
            <pre>{{ values }}</pre>
          </div>

          <div>
            <n-text strong>Схема валидации</n-text>
            <pre>{{ schemaPreview }}</pre>
          </div>

          <div>
            <n-text strong>Ошибки</n-text>
            <pre>{{ errors }}</pre>
          </div>
        </n-space>
      </n-card>
    </n-gi>
  </n-grid>
</template>

<script setup lang="ts">
import { reactive, markRaw } from 'vue'
import { NColorPicker, NDatePicker, NInput, NInputNumber } from 'naive-ui'
import { useFormValidation } from '@/composables/use-form-validation'
import { validator } from '@/utils/validators'
import type { ValidationSchema } from '@/utils/types'

// Типизируем форму
type Values = {
  name: string | null
  username: string | null
  age: number | null
  birthday: number | null
  color: string | null
}

// Типизируем поля, которые отрисовывам в template
type Field = {
  key: keyof Values
  label: string
  component: any
  props?: Record<string, any>
}

// Поля, которые отрисовывам в template
const fields: Field[] = [
  { key: 'name', label: 'Имя (RU)', component: markRaw(NInput) },
  { key: 'username', label: 'Логин (EN)', component: markRaw(NInput) },
  { key: 'age', label: 'Возраст', component: markRaw(NInputNumber) },
  {
    key: 'birthday',
    label: 'День рождения',
    component: markRaw(NDatePicker),
    props: {
      type: 'date',
      clearable: true,
    },
  },
  { key: 'color', label: 'Цвет', component: markRaw(NColorPicker) },
]

// Форма
const values = reactive<Values>({
  name: null,
  username: null,
  age: null,
  birthday: null,
  color: null,
})

// Схема для валидации
const schema: ValidationSchema<Values> = {
  name: validator.string().required().ru(),
  username: validator.string().required().en().min(3),
  age: validator.number().required().min(14).max(99),
  birthday: validator.date().between('1900-01-01', Date.now()),
  color: validator.string().custom((value) => {
    if (!value) return true

    const regex =
      /^rgba\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(?!0(?:\.0+)?\s*\))([\d.]+)\s*\)$/i

    return regex.test(value)
  }, 'Прозрачный цвет недопустим'),
}

// Текст схемы валидации для демонстрации в template
const schemaPreview = `{
  name: validator.string().required().ru(),
  username: validator.string().required().en().min(3),
  age: validator.number().required().min(14).max(99),
  birthday: validator.date().between('1900-01-01', Date.now()),
  color: validator.string().custom((value) => {
    if (!value) return true

    const regex = /^rgba\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(?!0(?:\.0+)?\s*\))([\d.]+)\s*\)$/i;
    
    return regex.test(value)
  }, 'Прозрачный цвет недопустим'),
}
`
// Используем композаблу
const { errors, isValid, validateField, validateAll, reset } = useFormValidation(values, schema)
</script>
