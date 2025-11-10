import axios from 'axios'

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
})

// Add token to requests if available
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token')
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

export type PollOption = { id: number, pollId: number, optionText: string, votes: number }
export type Poll = { id: number, question: string, closed: boolean, createdAt: string, userId?: number, options: PollOption[] }

export async function listPolls(): Promise<Poll[]> {
    const { data } = await api.get('/polls')
    return data
}

export async function getPoll(id: string | number): Promise<Poll> {
    const { data } = await api.get(`/polls/${id}`)
    return data
}

export async function createPoll(question: string, options: string[]): Promise<number> {
    const res = await api.post('/polls', { question, options })
    const location = res.headers['location'] as string | undefined
    if (location) {
        const id = location.split('/').pop()
        return Number(id)
    }
    return 0
}

export async function vote(pollId: number, optionId: number): Promise<void> {
    await api.post(`/polls/${pollId}/vote`, { optionId })
}

export async function closePoll(pollId: number): Promise<void> {
    await api.post(`/polls/${pollId}/close`)
}

export type AuthResponse = { token: string; username: string; userId: number }

export async function login(username: string, password: string): Promise<AuthResponse> {
    const { data } = await api.post('/auth/login', { username, password })
    return data
}

export async function register(username: string, email: string, password: string): Promise<AuthResponse> {
    const { data } = await api.post('/auth/register', { username, email, password })
    return data
}

export async function googleLogin(idToken: string): Promise<AuthResponse> {
    const { data } = await api.post('/auth/google', { idToken })
    return data
}


