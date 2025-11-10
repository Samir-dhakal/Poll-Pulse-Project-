import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { listPolls, type Poll } from '../lib/api'
import { useAuth } from '../context/AuthContext'

export default function Home() {
    const [polls, setPolls] = useState<Poll[] | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [searchQuery, setSearchQuery] = useState('')
    const [filterStatus, setFilterStatus] = useState<'all' | 'open' | 'closed'>('all')
    const { user } = useAuth()

    useEffect(() => {
        listPolls()
            .then(setPolls)
            .catch(err => setError(err.message))
    }, [])

    const filteredPolls = polls?.filter(poll => {
        const matchesSearch = poll.question.toLowerCase().includes(searchQuery.toLowerCase())
        const matchesFilter =
            filterStatus === 'all' ||
            (filterStatus === 'open' && !poll.closed) ||
            (filterStatus === 'closed' && poll.closed)
        return matchesSearch && matchesFilter
    }) || []

    const totalVotes = polls?.reduce((sum, poll) =>
        sum + poll.options.reduce((s, opt) => s + opt.votes, 0), 0) || 0
    const openPolls = polls?.filter(p => !p.closed).length || 0

    if (error) {
        return (
            <div className="max-w-7xl mx-auto">
                <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-red-800 shadow-sm">
                    <div className="flex items-center">
                        <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <div>
                            <p className="font-semibold text-lg">Error loading polls</p>
                            <p className="text-sm mt-1">{error}</p>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    if (!polls) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-indigo-600 border-t-transparent mb-4"></div>
                    <p className="text-gray-600 text-lg font-medium">Loading polls...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-8">
            {/* Hero Section */}
            <div className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 rounded-2xl shadow-2xl">
                <div className="absolute inset-0 bg-black opacity-10 pointer-events-none"></div>
                <div className="relative px-8 py-12 sm:px-12 sm:py-16 z-10">
                    <div className="max-w-3xl">
                        <h1 className="text-4xl sm:text-5xl font-extrabold text-white mb-4">
                            Welcome to PollPulse
                        </h1>
                        <p className="text-xl text-indigo-100 mb-8">
                            Share your opinions, gather insights, and make decisions together.
                            Discover what the community thinks.
                        </p>
                        {user ? (
                            <Link
                                to="/create"
                                className="inline-flex items-center px-6 py-3 bg-white text-indigo-600 font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
                            >
                                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                </svg>
                                Create New Poll
                            </Link>
                        ) : (
                            <div className="flex flex-col sm:flex-row gap-4">
                                <Link
                                    to="/register"
                                    className="inline-flex items-center justify-center px-6 py-3 bg-white text-indigo-600 font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
                                >
                                    Get Started
                                </Link>
                                <Link
                                    to="/login"
                                    className="inline-flex items-center justify-center px-6 py-3 bg-indigo-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
                                >
                                    Sign In
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
                {/* Decorative elements */}
                <div className="absolute top-0 right-0 -mt-4 -mr-4 w-72 h-72 bg-white opacity-10 rounded-full blur-3xl pointer-events-none"></div>
                <div className="absolute bottom-0 left-0 -mb-4 -ml-4 w-72 h-72 bg-indigo-300 opacity-20 rounded-full blur-3xl pointer-events-none"></div>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 hover:shadow-lg transition-shadow">
                    <div className="flex items-center">
                        <div className="p-3 bg-indigo-100 rounded-lg">
                            <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                            </svg>
                        </div>
                        <div className="ml-4">
                            <p className="text-sm font-medium text-gray-600">Total Polls</p>
                            <p className="text-2xl font-bold text-gray-900">{polls.length}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 hover:shadow-lg transition-shadow">
                    <div className="flex items-center">
                        <div className="p-3 bg-green-100 rounded-lg">
                            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <div className="ml-4">
                            <p className="text-sm font-medium text-gray-600">Open Polls</p>
                            <p className="text-2xl font-bold text-gray-900">{openPolls}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 hover:shadow-lg transition-shadow">
                    <div className="flex items-center">
                        <div className="p-3 bg-purple-100 rounded-lg">
                            <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                        </div>
                        <div className="ml-4">
                            <p className="text-sm font-medium text-gray-600">Total Votes</p>
                            <p className="text-2xl font-bold text-gray-900">{totalVotes.toLocaleString()}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Search and Filter Section */}
            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
                <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex-1 relative">
                        <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <input
                            type="text"
                            placeholder="Search polls..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        />
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setFilterStatus('all')}
                            className={`px-4 py-2 rounded-lg font-medium transition-colors ${filterStatus === 'all'
                                ? 'bg-indigo-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            All
                        </button>
                        <button
                            onClick={() => setFilterStatus('open')}
                            className={`px-4 py-2 rounded-lg font-medium transition-colors ${filterStatus === 'open'
                                ? 'bg-green-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            Open
                        </button>
                        <button
                            onClick={() => setFilterStatus('closed')}
                            className={`px-4 py-2 rounded-lg font-medium transition-colors ${filterStatus === 'closed'
                                ? 'bg-gray-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            Closed
                        </button>
                    </div>
                </div>
            </div>

            {/* Polls Grid */}
            {filteredPolls.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-xl shadow-md border border-gray-100">
                    <svg className="mx-auto h-16 w-16 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No polls found</h3>
                    <p className="text-gray-500 mb-6">
                        {polls.length === 0
                            ? "No polls yet. Be the first to create one!"
                            : "Try adjusting your search or filter criteria."}
                    </p>
                    {user && polls.length === 0 && (
                        <Link
                            to="/create"
                            className="inline-flex items-center px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors"
                        >
                            Create Your First Poll
                        </Link>
                    )}
                </div>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {filteredPolls.map((p, index) => {
                        const totalVotes = p.options.reduce((sum, opt) => sum + opt.votes, 0)

                        return (
                            <Link
                                key={p.id}
                                to={`/polls/${p.id}`}
                                className="group bg-white rounded-xl shadow-md border border-gray-100 p-6 hover:shadow-xl hover:border-indigo-300 transition-all duration-300 transform hover:-translate-y-1"
                                style={{ animationDelay: `${index * 50}ms` }}
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <h3 className="text-lg font-bold text-gray-900 line-clamp-2 flex-1 pr-2 group-hover:text-indigo-600 transition-colors">
                                        {p.question}
                                    </h3>
                                    <span
                                        className={`px-3 py-1 text-xs font-semibold rounded-full flex-shrink-0 ${p.closed
                                            ? 'bg-gray-100 text-gray-700'
                                            : 'bg-green-100 text-green-700 animate-pulse'
                                            }`}
                                    >
                                        {p.closed ? 'Closed' : 'Open'}
                                    </span>
                                </div>

                                {p.options.length > 0 && (
                                    <div className="mb-4 space-y-2">
                                        <div className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                                            Options Preview
                                        </div>
                                        <div className="space-y-1.5">
                                            {p.options.slice(0, 2).map((opt, idx) => (
                                                <div key={opt.id} className="flex items-center justify-between text-sm">
                                                    <span className="text-gray-700 truncate">{opt.optionText}</span>
                                                    <span className="text-gray-500 font-medium ml-2">{opt.votes} votes</span>
                                                </div>
                                            ))}
                                            {p.options.length > 2 && (
                                                <div className="text-xs text-gray-400">
                                                    +{p.options.length - 2} more option{p.options.length - 2 !== 1 ? 's' : ''}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                                    <div className="flex items-center text-sm text-gray-500">
                                        <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        {new Date(p.createdAt).toLocaleDateString()}
                                    </div>
                                    <div className="flex items-center text-sm font-semibold text-indigo-600 group-hover:text-indigo-700">
                                        <span>{totalVotes} {totalVotes === 1 ? 'vote' : 'votes'}</span>
                                        <svg className="w-4 h-4 ml-1 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                        </svg>
                                    </div>
                                </div>
                            </Link>
                        )
                    })}
                </div>
            )}
        </div>
    )
}


