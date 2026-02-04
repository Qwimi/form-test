// Проверка на то является ли значение файлом
const isFile = (field: any): field is File | Blob => field instanceof File || field instanceof Blob

// Проверка объекта на наличие файла
export const hasFiles = (obj: Record<string, any>): boolean => {
  // Проходим по всем значениям объекта или массива
  return Object.values(obj).some((value) => {
    // Если нашли файл
    if (isFile(value)) return true

    // Если в поле массив или объект и не falsy значеение(а именно null)
    if (value && typeof value === 'object') {
      return hasFiles(value)
    }

    return false
  })
}

// Преобразуем объект в formData
export const convertToFormData = (
  obj: Record<string, any>,
  formData = new FormData(),
  parentKey = '',
): FormData => {
  Object.entries(obj).forEach(([key, value]) => {
    // Формируем ключ для formData
    const formKey = parentKey ? `${parentKey}[${key}]` : key

    // Если в поле вложенные объекты или массивы(и не файлы) - уходим в рекурсию
    if (value && typeof value === 'object' && !isFile(value)) {
      convertToFormData(value, formData, formKey)
    }
    // Все значение кроме объектов и undefinded просто добавляем в formData
    else if (value !== undefined) {
      formData.append(formKey, value)
    }
  })

  return formData
}
