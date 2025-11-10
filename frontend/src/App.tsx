import { Link, Route, Routes, useLocation, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Home from './pages/Home'
import CreatePoll from './pages/CreatePoll'
import PollDetails from './pages/PollDetails'
import Login from './pages/Login'
import Register from './pages/Register'

function Nav() {
    const { pathname } = useLocation()
    const { user, logout } = useAuth()

    return (
        <nav className="bg-white shadow-sm border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex items-center">
                        <Link to="/" className="flex items-center space-x-2">
                            <span className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                                PollPulse
                            </span>
                        </Link>
                        <div className="hidden sm:ml-10 sm:flex sm:space-x-8">
                            <Link 
                                className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors ${
                                    pathname === '/' 
                                        ? 'border-indigo-500 text-gray-900' 
                                        : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                                }`} 
                                to="/"
                            >
                                Home
                            </Link>
                            {user && (
                                <Link 
                                    className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors ${
                                        pathname === '/create' 
                                            ? 'border-indigo-500 text-gray-900' 
                                            : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                                    }`} 
                                    to="/create"
                                >
                                    Create Poll
                                </Link>
                            )}
                        </div>
                    </div>
                    <div className="flex items-center space-x-4">
                        {user ? (
                            <>
                                <span className="text-sm text-gray-700">Welcome, <span className="font-medium">{user.username}</span></span>
                                <button
                                    onClick={logout}
                                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                                >
                                    Logout
                                </button>
                            </>
                        ) : (
                            <>
                                <Link 
                                    to="/login"
                                    className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                                >
                                    Sign in
                                </Link>
                                <Link 
                                    to="/register"
                                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                                >
                                    Sign up
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    )
}

function ProtectedRoute({ children }: { children: React.ReactElement }) {
    const { user, isLoading } = useAuth()
    
    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-gray-500">Loading...</div>
            </div>
        )
    }
    
    if (!user) {
        return <Navigate to="/login" replace />
    }
    
    return children
}

export default function App() {
    return (
        <div className="min-h-screen flex flex-col bg-gray-50">
            <Nav />
            <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route 
                        path="/create" 
                        element={
                            <ProtectedRoute>
                                <CreatePoll />
                            </ProtectedRoute>
                        } 
                    />
                    <Route path="/polls/:id" element={<PollDetails />} />
                </Routes>
            </main>
        </div>
    )
}


