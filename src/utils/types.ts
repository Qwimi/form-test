export type ValidationRule<T = any> = (value: T) => string | null

export interface Validator<T> {
    getRules(): ValidationRule<T>[]
}

export type ValidationSchema<T> = {
    [K in keyof T]?: Validator<T[K]>
}

export type ApiMethod = 'get' | 'post' | 'put' | 'delete' | 'patch'