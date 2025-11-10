import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { login, register, googleLogin, type AuthResponse } from '../lib/api'

interface AuthContextType {
    user: { username: string; userId: number } | null
    token: string | null
    login: (username: string, password: string) => Promise<void>
    loginWithGoogle: (idToken: string) => Promise<void>
    register: (username: string, email: string, password: string) => Promise<void>
    logout: () => void
    isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<{ username: string; userId: number } | null>(null)
    const [token, setToken] = useState<string | null>(null)
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        const savedToken = localStorage.getItem('token')
        const savedUser = localStorage.getItem('user')
        if (savedToken && savedUser) {
            setToken(savedToken)
            setUser(JSON.parse(savedUser))
        }
        setIsLoading(false)
    }, [])

    const handleLogin = async (username: string, password: string) => {
        const response = await login(username, password)
        setToken(response.token)
        setUser({ username: response.username, userId: response.userId })
        localStorage.setItem('token', response.token)
        localStorage.setItem('user', JSON.stringify({ username: response.username, userId: response.userId }))
    }

    const handleRegister = async (username: string, email: string, password: string) => {
        const response = await register(username, email, password)
        setToken(response.token)
        setUser({ username: response.username, userId: response.userId })
        localStorage.setItem('token', response.token)
        localStorage.setItem('user', JSON.stringify({ username: response.username, userId: response.userId }))
    }

    const handleGoogleLogin = async (idToken: string) => {
        const response = await googleLogin(idToken)
        setToken(response.token)
        setUser({ username: response.username, userId: response.userId })
        localStorage.setItem('token', response.token)
        localStorage.setItem('user', JSON.stringify({ username: response.username, userId: response.userId }))
    }

    const handleLogout = () => {
        setToken(null)
        setUser(null)
        localStorage.removeItem('token')
        localStorage.removeItem('user')
    }

    return (
        <AuthContext.Provider value={{
            user,
            token,
            login: handleLogin,
            loginWithGoogle: handleGoogleLogin,
            register: handleRegister,
            logout: handleLogout,
            isLoading
        }}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const context = useContext(AuthContext)
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider')
    }
    return context
}

