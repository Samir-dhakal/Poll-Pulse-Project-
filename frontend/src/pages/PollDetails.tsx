import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { closePoll, getPoll, vote, type Poll } from '../lib/api'
import { Pie, PieChart, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import { useAuth } from '../context/AuthContext'

const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#ef4444', '#06b6d4']

export default function PollDetails() {
    const { id } = useParams()
    const navigate = useNavigate()
    const { user } = useAuth()
    const [poll, setPoll] = useState<Poll | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [loading, setLoading] = useState(true)
    const [voting, setVoting] = useState(false)

    async function refresh() {
        if (!id) return
        setLoading(true)
        try {
            const p = await getPoll(id)
            setPoll(p)
        } catch (e: any) {
            setError(e.response?.status === 404 ? 'Poll not found' : e.message)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => { refresh() }, [id])

    async function onVote(optionId: number) {
        if (!poll || voting) return
        setVoting(true)
        setError(null)
        try {
            await vote(poll.id, optionId)
            await refresh()
        } catch (e: any) {
            const errorMessage = e.response?.data?.error || 'Failed to vote. Please try again.'
            setError(errorMessage)
        } finally {
            setVoting(false)
        }
    }

    async function onClose() {
        if (!poll) return
        if (!confirm('Are you sure you want to close this poll?')) return
        try {
            await closePoll(poll.id)
            await refresh()
        } catch (e: any) {
            if (e.response?.status === 403) {
                setError('You can only close polls you created')
            } else {
                setError('Failed to close poll')
            }
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-indigo-600 border-t-transparent mb-4"></div>
                    <p className="text-gray-600 text-lg font-medium">Loading poll...</p>
                </div>
            </div>
        )
    }

    if (error && !poll) {
        return (
            <div className="max-w-2xl mx-auto">
                <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-8 shadow-lg">
                    <div className="flex items-center mb-4">
                        <svg className="w-8 h-8 text-red-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <p className="font-semibold text-lg text-red-800">Error</p>
                    </div>
                    <p className="text-red-700 mb-6">{error}</p>
                    <button
                        onClick={() => navigate('/')}
                        className="inline-flex items-center px-6 py-3 bg-red-600 text-white font-semibold rounded-xl hover:bg-red-700 transition-colors"
                    >
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                        Back to Home
                    </button>
                </div>
            </div>
        )
    }

    if (!poll) return null

    const totalVotes = poll.options.reduce((sum, opt) => sum + opt.votes, 0)
    const data = poll.options.map(o => ({
        name: o.optionText,
        value: o.votes,
        percentage: totalVotes > 0 ? ((o.votes / totalVotes) * 100).toFixed(1) : '0'
    }))
    const isOwner = user && poll.userId && poll.userId === user.userId

    return (
        <div className="max-w-5xl mx-auto space-y-8">
            {/* Back Button */}
            <Link
                to="/"
                className="inline-flex items-center text-indigo-600 hover:text-indigo-700 font-medium transition-colors group"
            >
                <svg className="w-5 h-5 mr-2 transform group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Back to Polls
            </Link>

            {/* Poll Header Card */}
            <div className="bg-gradient-to-br from-white to-indigo-50 rounded-2xl shadow-xl border border-gray-100 p-8 md:p-10">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6 mb-6">
                    <div className="flex-1">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                                </svg>
                            </div>
                            <span className={`px-4 py-1.5 text-sm font-bold rounded-full ${poll.closed
                                    ? 'bg-gray-200 text-gray-700'
                                    : 'bg-green-100 text-green-700 animate-pulse'
                                }`}>
                                {poll.closed ? 'Closed' : 'Open'}
                            </span>
                        </div>
                        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4 leading-tight">{poll.question}</h1>
                        <div className="flex flex-wrap items-center gap-6 text-sm text-gray-600">
                            <span className="flex items-center bg-white px-3 py-1.5 rounded-lg shadow-sm">
                                <svg className="w-5 h-5 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                {new Date(poll.createdAt).toLocaleDateString('en-US', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric'
                                })}
                            </span>
                            <span className="flex items-center bg-white px-3 py-1.5 rounded-lg shadow-sm">
                                <svg className="w-5 h-5 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                </svg>
                                {totalVotes} {totalVotes === 1 ? 'vote' : 'votes'}
                            </span>
                        </div>
                    </div>
                    {!poll.closed && isOwner && (
                        <button
                            onClick={onClose}
                            className="px-6 py-3 text-sm font-semibold text-red-700 bg-red-50 border-2 border-red-200 rounded-xl hover:bg-red-100 hover:border-red-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-all duration-200 transform hover:scale-105"
                        >
                            <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                            Close Poll
                        </button>
                    )}
                </div>

                {/* Error Display */}
                {error && (
                    <div className="mb-6 rounded-xl bg-red-50 p-4 border-2 border-red-200 animate-pulse">
                        <div className="flex items-start">
                            <svg className="w-5 h-5 text-red-600 mr-3 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <div className="flex-1">
                                <p className="text-sm font-semibold text-red-800">Error</p>
                                <p className="text-sm text-red-700 mt-1">{error}</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Voting Section */}
                {!poll.closed && (
                    <div className="mt-8 pt-8 border-t border-gray-200">
                        <div className="flex items-center mb-6">
                            <div className="p-2 bg-indigo-100 rounded-lg mr-3">
                                <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900">Cast Your Vote</h2>
                        </div>
                        <div className="grid gap-4">
                            {poll.options.map((o, index) => (
                                <button
                                    key={o.id}
                                    onClick={() => onVote(o.id)}
                                    disabled={voting}
                                    className="group relative text-left px-6 py-4 border-2 border-gray-200 rounded-xl hover:border-indigo-400 hover:bg-gradient-to-r hover:from-indigo-50 hover:to-purple-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 shadow-sm hover:shadow-md"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center flex-1">
                                            <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center mr-4 group-hover:from-indigo-200 group-hover:to-purple-200 transition-colors">
                                                <span className="text-base font-bold text-indigo-600">{index + 1}</span>
                                            </div>
                                            <span className="text-lg font-semibold text-gray-900 group-hover:text-indigo-700 transition-colors">
                                                {o.optionText}
                                            </span>
                                        </div>
                                        <svg className="w-6 h-6 text-gray-400 group-hover:text-indigo-600 transform group-hover:translate-x-1 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                        </svg>
                                    </div>
                                </button>
                            ))}
                        </div>
                        {voting && (
                            <div className="mt-4 text-center">
                                <div className="inline-flex items-center text-indigo-600">
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Processing your vote...
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Results Section */}
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 md:p-10">
                <div className="flex items-center mb-8">
                    <div className="p-2 bg-purple-100 rounded-lg mr-3">
                        <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                        </svg>
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900">Results</h2>
                </div>

                {totalVotes === 0 ? (
                    <div className="text-center py-12">
                        <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                        </svg>
                        <p className="text-lg text-gray-500 font-medium">No votes yet</p>
                        <p className="text-sm text-gray-400 mt-2">Be the first to vote!</p>
                    </div>
                ) : (
                    <div className="grid lg:grid-cols-2 gap-8">
                        {/* Pie Chart */}
                        <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={data}
                                        dataKey="value"
                                        nameKey="name"
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={120}
                                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}
                                        labelLine={false}
                                    >
                                        {data.map((entry, index) => (
                                            <Cell
                                                key={`cell-${index}`}
                                                fill={COLORS[index % COLORS.length]}
                                                stroke="#fff"
                                                strokeWidth={2}
                                            />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        formatter={(value: number) => [`${value} votes`, '']}
                                        contentStyle={{
                                            backgroundColor: '#fff',
                                            border: '1px solid #e5e7eb',
                                            borderRadius: '0.75rem',
                                            padding: '0.5rem'
                                        }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>

                        {/* Results List */}
                        <div className="space-y-4">
                            {poll.options
                                .map((o, index) => {
                                    const percentage = totalVotes > 0 ? (o.votes / totalVotes) * 100 : 0
                                    return { ...o, percentage, index }
                                })
                                .sort((a, b) => b.votes - a.votes)
                                .map((o, displayIndex) => {
                                    const isWinner = displayIndex === 0 && o.votes > 0
                                    return (
                                        <div
                                            key={o.id}
                                            className={`bg-gradient-to-r from-gray-50 to-white rounded-xl p-5 border-2 transition-all ${isWinner
                                                    ? 'border-yellow-300 shadow-lg transform scale-105'
                                                    : 'border-gray-100'
                                                }`}
                                        >
                                            {isWinner && (
                                                <div className="flex items-center mb-2">
                                                    <svg className="w-5 h-5 text-yellow-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                                    </svg>
                                                    <span className="text-xs font-bold text-yellow-600 uppercase tracking-wide">Winner</span>
                                                </div>
                                            )}
                                            <div className="flex items-center justify-between mb-3">
                                                <div className="flex items-center flex-1">
                                                    <div
                                                        className="w-4 h-4 rounded-full mr-3 flex-shrink-0"
                                                        style={{ backgroundColor: COLORS[o.index % COLORS.length] }}
                                                    ></div>
                                                    <span className="font-semibold text-gray-900 text-base">{o.optionText}</span>
                                                </div>
                                                <div className="text-right ml-4">
                                                    <div className="text-lg font-bold text-gray-900">{o.votes}</div>
                                                    <div className="text-xs text-gray-500">{o.votes === 1 ? 'vote' : 'votes'}</div>
                                                </div>
                                            </div>
                                            <div className="relative">
                                                <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                                                    <div
                                                        className="h-3 rounded-full transition-all duration-1000 ease-out shadow-sm"
                                                        style={{
                                                            width: `${o.percentage}%`,
                                                            backgroundColor: COLORS[o.index % COLORS.length],
                                                            backgroundImage: `linear-gradient(90deg, ${COLORS[o.index % COLORS.length]}, ${COLORS[o.index % COLORS.length]}dd)`
                                                        }}
                                                    />
                                                </div>
                                                <div className="absolute inset-0 flex items-center justify-end pr-2">
                                                    <span className="text-xs font-bold text-gray-700">{o.percentage.toFixed(1)}%</span>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })}
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}


