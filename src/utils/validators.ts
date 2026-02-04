import type { ValidationRule, Validator } from './types'

type DateLike = Date | string | number | null

// Общие методы для всех валидаторов
class ValidatorBase<T = any> implements Validator<T> {
  // Массив методов правил и конструктор для этого массива
  rules: ValidationRule<T>[]

  constructor() {
    this.rules = []
  }

  // Обязательное поле, провека на null, undefinded и пустую строку(не проверяем на falsy, так как в поле может быть false или 0)
  required(msg = 'Обязательное поле') {
    this.rules.push((value: T) => {
      if (value === null || value === undefined || String(value).trim() === '') return msg

      return null
    })
    return this
  }

  // Кастомное правило, на случай если не нашлось нужного уже готового правила
  // если кастомное правило возвращает falsy значение - считается, что проверка не прошла и будет показано сообщение msg
  custom(fn: (value: T) => boolean, msg: string) {
    this.rules.push((v) => (fn(v) ? null : msg))
    return this
  }

  // Получение массива с методами правил
  getRules() {
    return this.rules
  }
}

// Специфичные для строк правила
class ValidatorString extends ValidatorBase<string | null> {
  // Минимальное кол-во символов
  min(minLength: number, msg?: string) {
    this.rules.push((value) =>
      value !== null && value?.length < minLength
        ? (msg ?? `Минимум символов: ${minLength}`)
        : null,
    )
    return this
  }

  // Максимальное кол-во символов
  max(maxLength: number, msg?: string) {
    this.rules.push((value) =>
      value !== null && value?.length > maxLength
        ? (msg ?? `Максимум символов: ${maxLength}`)
        : null,
    )
    return this
  }

  // Конкретная длина строки
  length(length: number, msg?: string) {
    this.rules.push((value) =>
      value !== null && value?.length !== length
        ? (msg ?? `Длина поля должна быть равна ${length}`)
        : null,
    )
    return this
  }

  // Электронная почта
  email(msg = 'Некорректный email') {
    const emailReqExp =
      /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/
    this.rules.push((value) => (!value || emailReqExp.test(value) ? null : msg))
    return this
  }

  // Только кириллица
  ru(msg = 'Допустимы только русские буквы') {
    const regexp = /^[А-Яа-яЁё\s]+$/
    this.rules.push((value) => (!value || regexp.test(value) ? null : msg))
    return this
  }

  // Только латиница
  en(msg = 'Допустимы только английские буквы') {
    const regexp = /^[A-Za-z\s]+$/
    this.rules.push((value) => (!value || regexp.test(value) ? null : msg))
    return this
  }
}

// Специфичные для чисел правила
class ValidatorNumber extends ValidatorBase<number | null> {
  // Минимальное значение
  min(minValue: number, msg?: string) {
    this.rules.push((value) =>
      value !== null && value < minValue ? (msg ?? `Минимальное значение: ${minValue}`) : null,
    )
    return this
  }

  // Максимальное значение
  max(maxValue: number, msg?: string) {
    this.rules.push((value) =>
      value !== null && value > maxValue ? (msg ?? `Максимальное значение: ${maxValue}`) : null,
    )
    return this
  }
}

// Специфичные для логического типа правила
class ValidationBoolean extends ValidatorBase<boolean | null> {
  // Явяется ли значение конкретным true или false
  parse(expected: boolean, msg?: string) {
    this.rules.push((value) => {
      if (value === expected) return null

      return msg ?? (expected ? 'Поле должно быть отмечено' : 'Поле не должно быть отмечено')
    })
    return this
  }
}

// Специфичные для дат правила
class ValidatorDate extends ValidatorBase<DateLike | null> {
  // Метод которые приводит данные к дате
  private toDate(value: DateLike): Date | null {
    if (value === null) return null
    const date = value instanceof Date ? value : new Date(value)
    return isNaN(date.getTime()) ? null : date
  }

  // Проверка значения на валидность
  valid(msg = 'Некорректная дата') {
    this.rules.push((value) => (this.toDate(value) ? null : msg))
    return this
  }

  // Выбраннная дата не ранее даты
  min(minDate: DateLike, msg?: string) {
    this.rules.push((value) => {
      const date = this.toDate(value)
      const min = this.toDate(minDate)

      if (!date || !min) return null
      return date < min ? (msg ?? `Дата не может быть раньше ${min.toLocaleDateString()}`) : null
    })
    return this
  }

  // Выбраннная дата не позднее даты
  max(maxDate: DateLike, msg?: string) {
    this.rules.push((value) => {
      const date = this.toDate(value)
      const max = this.toDate(maxDate)

      if (!date || !max) return null
      return date > max ? (msg ?? `Дата не может быть позже ${max.toLocaleDateString()}`) : null
    })
    return this
  }

  // Выбраннная дата в промежутке дат
  between(from: DateLike, to: DateLike, msg?: string) {
    this.rules.push((value) => {
      const date = this.toDate(value)
      const fromDate = this.toDate(from)
      const toDate = this.toDate(to)

      if (!date || !fromDate || !toDate) return null

      return date < fromDate || date > toDate ? (msg ?? 'Дата вне допустимого диапазона') : null
    })
    return this
  }
}

// Общий объект для выбора нужного набора правил, чтобы не было необходимости импортировать конкретные валидаторы
export const validator = {
  string: () => new ValidatorString(),
  number: () => new ValidatorNumber(),
  boolean: () => new ValidationBoolean(),
  date: () => new ValidatorDate(),
}
