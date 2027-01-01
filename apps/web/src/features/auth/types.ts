export type UserRole = 'CLIENT' | 'AGENT' | 'ADMIN'

export interface IUser {
    id: string
    name: string
    email: string
    role: UserRole
}

export interface IUserRegister {
    name: string
    email: string
    password: string
}

export interface IUserLogin {
    email: string
    password: string
}
// export interface IUserRegister extends Pick<IUser, "email" | "password" | "name"> {}