import type { ValidationRule, Validator } from "./types"

type DateLike = Date | string | number | null

class ValidatorBase<T = any> implements Validator<T> {
    rules: ValidationRule<T>[]

    constructor() {
        this.rules = []
    }

    required(msg = 'Обязательное поле') {
        this.rules.push((value: T) => {
            if (value === null || value === undefined || String(value).trim() === '') return msg

            return null
        })
        return this
    }

    custom(fn: (value: T) => boolean, msg: string) {
        this.rules.push((v) => (fn(v) ? null : msg))
        return this
    }

    getRules() {
        return this.rules
    }
}

class ValidatorString extends ValidatorBase<string | null> {
    min(minLength: number, msg?: string) {
        this.rules.push((value) => value !== null && value?.length < minLength ? msg ?? `Минимум символов: ${minLength}` : null)
        return this
    }

    max(maxLength: number, msg?: string) {
        this.rules.push((value) => value !== null && value?.length > maxLength ? msg ?? `Максимум символов: ${maxLength}` : null)
        return this
    }

    length(length: number, msg?: string) {
        this.rules.push((value) => value !== null && value?.length !== length ? msg ?? `Длина поля должна быть равна ${length}` : null)
        return this
    }

    email(msg = 'Некорректный email') {
        const emailReqExp = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/
        this.rules.push((value) => (emailReqExp.test(value || '') ? null : msg))
        return this
    }

    ru(msg = 'Допустимы только русские буквы') {
        const regexp = /^[А-Яа-яЁё\s]+$/
        this.rules.push(value =>
            !value || regexp.test(value) ? null : msg
        )
        return this
    }

    en(msg = 'Допустимы только английские буквы') {
        const regexp = /^[A-Za-z\s]+$/
        this.rules.push(value =>
            !value || regexp.test(value) ? null : msg
        )
        return this
    }
}

class ValidatorNumber extends ValidatorBase<number | null> {
    min(minValue: number, msg?: string) {
        this.rules.push((value) => (value !== null && value < minValue ? msg ?? `Минимальное значение: ${minValue}` : null))
        return this
    }

    max(maxValue: number, msg?: string) {
        this.rules.push((value) => (value !== null && value > maxValue ? msg ?? `Максимальное значение: ${maxValue}` : null))
        return this
    }
}

class ValidationBoolean extends ValidatorBase<boolean | null> {
    parse(expected: Boolean, msg?: string) {
        this.rules.push((value) => {
            if (value !== expected) return null

            return msg ?? expected ? 'Поле должно быть отмечено' : 'Поле не должно быть отмечено'
        })
        return this
    }
}

class ValidatorDate extends ValidatorBase<DateLike | null> {
    private toDate(value: DateLike): Date | null {
        if (value === null) return null
        const date = value instanceof Date ? value : new Date(value)
        return isNaN(date.getTime()) ? null : date
    }

    valid(msg = 'Некорректная дата') {
        this.rules.push(value =>
            this.toDate(value) ? null : msg
        )
        return this
    }

    min(minDate: DateLike, msg?: string) {
        this.rules.push(value => {
            const date = this.toDate(value)
            const min = this.toDate(minDate)

            if (!date || !min) return null
            return date < min
                ? msg ?? `Дата не может быть раньше ${min.toLocaleDateString()}`
                : null
        })
        return this
    }

    max(maxDate: DateLike, msg?: string) {
        this.rules.push(value => {
            const date = this.toDate(value)
            const max = this.toDate(maxDate)

            if (!date || !max) return null
            return date > max
                ? msg ?? `Дата не может быть позже ${max.toLocaleDateString()}`
                : null
        })
        return this
    }

    between(from: DateLike, to: DateLike, msg?: string) {
        this.rules.push(value => {
            const date = this.toDate(value)
            const fromDate = this.toDate(from)
            const toDate = this.toDate(to)

            if (!date || !fromDate || !toDate) return null

            return date < fromDate || date > toDate
                ? msg ?? 'Дата вне допустимого диапазона'
                : null
        })
        return this
    }
}


export const validator = {
    string: () => new ValidatorString(),
    number: () => new ValidatorNumber(),
    boolean: () => new ValidationBoolean(),
    date: () => new ValidatorDate()
}