# Тестовое задание

## [Демо](https://qwimi.github.io/form-test/#/)

## Стек
Vue 3 (Composition API), TypeScript, Vite, Naive UI.

## Структура папки src

```
form-test/
    └── src/
        ├── composables/
        │   ├── use-api-request.ts     # Композабл для обращения к API
        │   ├── use-form-validation.ts # Композабл для валидации форм
        ├── router/
        │   ├── index.ts               # Роутинг
        ├── utils/
        │   ├── api-body-preparer.ts   # Преобразование данных в FormData/JSON
        │   ├── types.ts               # Общие интерфейсы и типы данных
        │   ├── validators.ts          # Логика и правила для валидации полей
        ├── views/
        │   ├── first-task.vue         # Демонстрация первой задачи
        │   └── second-task.vue        # Демонстрация второй задачи
        ├── App.vue
        └── main.ts
```

## Установка и запуск

1. Установка зависимостей

```sh
pnpm install
```

2. Запуск в режиме разработки

```sh
pnpm run dev
```

3. Сборка проекта

```sh
pnpm run build
```
