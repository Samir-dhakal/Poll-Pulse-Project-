import { useState } from 'react'
import { createPoll } from '../lib/api'
import { useNavigate } from 'react-router-dom'

export default function CreatePoll() {
    const [question, setQuestion] = useState('')
    const [options, setOptions] = useState<string[]>(['', ''])
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const navigate = useNavigate()

    function updateOption(i: number, value: string) {
        setOptions(prev => prev.map((o, idx) => idx === i ? value : o))
    }

    function addOption() {
        setOptions(prev => [...prev, ''])
    }

    function removeOption(i: number) {
        if (options.length > 2) {
            setOptions(prev => prev.filter((_, idx) => idx !== i))
        }
    }

    async function onSubmit(e: React.FormEvent) {
        e.preventDefault()
        setError(null)
        const clean = options.map(o => o.trim()).filter(o => o.length > 0)
        if (!question.trim() || clean.length < 2) {
            setError('Question and at least 2 options are required')
            return
        }
        setSubmitting(true)
        try {
            const id = await createPoll(question.trim(), clean)
            navigate(`/polls/${id}`)
        } catch (err: any) {
            setError(err.response?.data?.message || err.message || 'Failed to create poll')
        } finally {
            setSubmitting(false)
        }
    }

    const questionLength = question.length
    const filledOptions = options.filter(o => o.trim().length > 0).length
    const canSubmit = question.trim().length > 0 && filledOptions >= 2 && !submitting

    return (
        <div className="max-w-4xl mx-auto">
            {/* Header Section */}
            <div className="mb-8">
                <div className="flex items-center mb-4">
                    <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg mr-4">
                        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                        </svg>
                    </div>
                    <div>
                        <h1 className="text-4xl font-extrabold text-gray-900">Create a New Poll</h1>
                        <p className="mt-2 text-lg text-gray-600">Share your question and gather opinions from the community</p>
                    </div>
                </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
                {/* Main Form Section */}
                <div className="lg:col-span-2">
                    <form onSubmit={onSubmit} className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 space-y-8">
                        {/* Question Section */}
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <label htmlFor="question" className="flex items-center text-base font-semibold text-gray-900">
                                    <svg className="w-5 h-5 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    Poll Question
                                </label>
                                <span className={`text-sm font-medium ${questionLength > 500 ? 'text-red-600' : 'text-gray-500'}`}>
                                    {questionLength}/500
                                </span>
                            </div>
                            <textarea
                                id="question"
                                value={question}
                                onChange={e => setQuestion(e.target.value)}
                                maxLength={500}
                                rows={3}
                                className="block w-full rounded-xl border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 transition-all px-4 py-3 border text-base resize-none"
                                placeholder="What would you like to ask? (e.g., What's your favorite programming language?)"
                            />
                            <p className="text-sm text-gray-500 flex items-center">
                                <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                Make your question clear and engaging to get better responses
                            </p>
                        </div>

                        {/* Options Section */}
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <label className="flex items-center text-base font-semibold text-gray-900">
                                    <svg className="w-5 h-5 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                                    </svg>
                                    Poll Options
                                </label>
                                <span className="text-sm font-medium text-gray-500">
                                    {filledOptions}/{options.length} filled
                                </span>
                            </div>
                            <div className="space-y-3">
                                {options.map((opt, i) => (
                                    <div key={i} className="group relative">
                                        <div className="flex items-center gap-3">
                                            <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center">
                                                <span className="text-sm font-bold text-indigo-600">{i + 1}</span>
                                            </div>
                                            <input
                                                value={opt}
                                                onChange={e => updateOption(i, e.target.value)}
                                                maxLength={255}
                                                className="flex-1 rounded-xl border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 transition-all px-4 py-3 border text-base"
                                                placeholder={`Option ${i + 1} (e.g., Python, JavaScript, Java...)`}
                                            />
                                            {options.length > 2 && (
                                                <button
                                                    type="button"
                                                    onClick={() => removeOption(i)}
                                                    className="flex-shrink-0 px-4 py-3 text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl hover:bg-red-100 hover:border-red-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-all duration-200 transform hover:scale-105"
                                                >
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <button
                                type="button"
                                onClick={addOption}
                                disabled={options.length >= 10}
                                className="w-full inline-flex items-center justify-center px-4 py-3 border-2 border-dashed border-gray-300 text-sm font-medium rounded-xl text-gray-700 bg-gray-50 hover:bg-gray-100 hover:border-indigo-400 hover:text-indigo-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                </svg>
                                {options.length >= 10 ? 'Maximum 10 options' : 'Add Another Option'}
                            </button>
                            <p className="text-sm text-gray-500 flex items-start">
                                <svg className="w-4 h-4 mr-1.5 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                You need at least 2 options. You can add up to 10 options total.
                            </p>
                        </div>

                        {/* Error Display */}
                        {error && (
                            <div className="rounded-xl bg-red-50 p-4 border-2 border-red-200 animate-pulse">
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

                        {/* Action Buttons */}
                        <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-6 border-t border-gray-200">
                            <button
                                type="button"
                                onClick={() => navigate('/')}
                                className="px-6 py-3 border-2 border-gray-300 text-base font-semibold rounded-xl text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-all duration-200"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={!canSubmit}
                                className="px-8 py-3 border border-transparent text-base font-semibold rounded-xl text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105 disabled:hover:scale-100 shadow-lg hover:shadow-xl"
                            >
                                {submitting ? (
                                    <span className="flex items-center">
                                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Creating Poll...
                                    </span>
                                ) : (
                                    <span className="flex items-center">
                                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                        </svg>
                                        Create Poll
                                    </span>
                                )}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Preview/Help Section */}
                <div className="lg:col-span-1 space-y-6">
                    {/* Preview Card */}
                    <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl shadow-lg border border-indigo-100 p-6 sticky top-8">
                        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                            <svg className="w-5 h-5 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                            Preview
                        </h3>
                        <div className="space-y-4">
                            {question.trim() ? (
                                <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
                                    <p className="font-semibold text-gray-900 mb-3">{question}</p>
                                    <div className="space-y-2">
                                        {options.filter(o => o.trim()).slice(0, 3).map((opt, idx) => (
                                            <div key={idx} className="flex items-center text-sm text-gray-600">
                                                <div className="w-2 h-2 rounded-full bg-indigo-400 mr-2"></div>
                                                <span className="truncate">{opt}</span>
                                            </div>
                                        ))}
                                        {options.filter(o => o.trim()).length > 3 && (
                                            <div className="text-xs text-gray-400 pl-4">
                                                +{options.filter(o => o.trim()).length - 3} more option{options.filter(o => o.trim()).length - 3 !== 1 ? 's' : ''}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ) : (
                                <div className="bg-white rounded-xl p-8 text-center border border-gray-200">
                                    <svg className="w-12 h-12 mx-auto text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                                    </svg>
                                    <p className="text-sm text-gray-400">Your poll preview will appear here</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Tips Card */}
                    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                            <svg className="w-5 h-5 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                            </svg>
                            Tips
                        </h3>
                        <ul className="space-y-3 text-sm text-gray-600">
                            <li className="flex items-start">
                                <svg className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                                <span>Keep your question clear and concise</span>
                            </li>
                            <li className="flex items-start">
                                <svg className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                                <span>Provide balanced and distinct options</span>
                            </li>
                            <li className="flex items-start">
                                <svg className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                                <span>Use 3-5 options for better engagement</span>
                            </li>
                            <li className="flex items-start">
                                <svg className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                                <span>Review your poll before publishing</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    )
}


