'use client'

import { useState, useEffect } from 'react'
import { askAI } from '@/lib/ai'
import { ErrorCard } from '@/components/ErrorCard'
import { Toast } from '@/components/Toast'
import { Skeleton } from '@/components/Skeleton'
import { cn } from '@/lib/utils'

interface ErrorItem {
  id: string
  rawError: string
  processedMessage: string
  tone: 'formal' | 'casual' | 'apologetic'
  source: string
  timestamp: string
  status: 'pending' | 'completed' | 'failed'
}

const initialErrors: ErrorItem[] = [
  {
    id: '1',
    rawError: 'SQLSTATE[HY000] [2002] Connection refused',
    processedMessage: "We're having trouble connecting to our database right now. Please try again in a moment.",
    tone: 'apologetic',
    source: 'Database Service',
    timestamp: '2024-03-15T14:30:00Z',
    status: 'completed'
  },
  {
    id: '2',
    rawError: 'JWT Token Expired: signature verification failed',
    processedMessage: 'Your session has expired. Please sign in again to continue.',
    tone: 'formal',
    source: 'Auth Service',
    timestamp: '2024-03-14T09:15:00Z',
    status: 'completed'
  },
  {
    id: '3',
    rawError: 'StripeCardError: Your card was declined.',
    processedMessage: "Your payment didn't go through. Try a different card or check with your bank.",
    tone: 'casual',
    source: 'Payment Gateway',
    timestamp: '2024-03-13T16:45:00Z',
    status: 'completed'
  },
  {
    id: '4',
    rawError: 'TypeError: Cannot read property map of undefined',
    processedMessage: "We couldn't load your data properly. Refreshing the page should fix this.",
    tone: 'casual',
    source: 'Frontend App',
    timestamp: '2024-03-12T11:20:00Z',
    status: 'completed'
  },
  {
    id: '5',
    rawError: 'HTTP 429 Too Many Requests',
    processedMessage: "You've sent too many requests recently. Please wait a bit before trying again.",
    tone: 'formal',
    source: 'API Gateway',
    timestamp: '2024-03-11T08:55:00Z',
    status: 'completed'
  },
  {
    id: '6',
    rawError: 'ENOENT: no such file or directory, open /uploads/report.pdf',
    processedMessage: "We couldn't find the file you're looking for. It may have been moved or deleted.",
    tone: 'apologetic',
    source: 'File Storage',
    timestamp: '2024-03-10T13:40:00Z',
    status: 'completed'
  },
  {
    id: '7',
    rawError: 'CORS policy: No Access-Control-Allow-Origin header',
    processedMessage: 'Access blocked for security reasons. Please contact support if this persists.',
    tone: 'formal',
    source: 'Web Server',
    timestamp: '2024-03-09T10:25:00Z',
    status: 'completed'
  },
  {
    id: '8',
    rawError: 'Memory limit exhausted: Allowed memory size of 134217728 bytes exhausted',
    processedMessage: "This task requires more memory than currently available. Try processing fewer items at once.",
    tone: 'apologetic',
    source: 'Worker Process',
    timestamp: '2024-03-08T15:10:00Z',
    status: 'completed'
  },
  {
    id: '9',
    rawError: 'ETIMEDOUT: Connection timed out after 30000ms',
    processedMessage: "This is taking longer than expected. Check your connection and try again.",
    tone: 'casual',
    source: 'Network Layer',
    timestamp: '2024-03-07T09:30:00Z',
    status: 'completed'
  },
  {
    id: '10',
    rawError: 'ValidationError: email must be a valid email address',
    processedMessage: 'Please enter a valid email address to continue.',
    tone: 'formal',
    source: 'Form Validator',
    timestamp: '2024-03-06T14:15:00Z',
    status: 'completed'
  },
  {
    id: '11',
    rawError: '503 Service Unavailable: Backend server at capacity',
    processedMessage: "We're experiencing high traffic right now. Please try again shortly.",
    tone: 'apologetic',
    source: 'Load Balancer',
    timestamp: '2024-03-05T11:45:00Z',
    status: 'completed'
  },
  {
    id: '12',
    rawError: 'ReferenceError: fetch is not defined',
    processedMessage: "We're having a technical issue on our end. Our team has been notified.",
    tone: 'apologetic',
    source: 'Runtime Engine',
    timestamp: '2024-03-04T16:20:00Z',
    status: 'completed'
  }
]

export default function ErrorFluent() {
  const [activeTab, setActiveTab] = useState('home')
  const [errors, setErrors] = useState<ErrorItem[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('date')
  const [toast, setToast] = useState<{ message: string; id: number } | null>(null)
  const [darkMode, setDarkMode] = useState(true)
  const [userName, setUserName] = useState('Alex Chen')
  
  const [rawError, setRawError] = useState('')
  const [selectedTone, setSelectedTone] = useState<'formal' | 'casual' | 'apologetic'>('casual')
  const [errorSource, setErrorSource] = useState('')
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  const [isProcessing, setIsProcessing] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem('errorfluent_data')
    const savedUser = localStorage.getItem('errorfluent_user')
    const savedTheme = localStorage.getItem('errorfluent_theme')
    
    if (saved) {
      setErrors(JSON.parse(saved))
    } else {
      setErrors(initialErrors)
    }
    
    if (savedUser) setUserName(savedUser)
    if (savedTheme) {
      setDarkMode(savedTheme === 'dark')
      document.documentElement.classList.toggle('light', savedTheme === 'light')
    }
    
    setTimeout(() => setLoading(false), 600)
  }, [])

  useEffect(() => {
    localStorage.setItem('errorfluent_data', JSON.stringify(errors))
  }, [errors])

  useEffect(() => {
    localStorage.setItem('errorfluent_user', userName)
    localStorage.setItem('errorfluent_theme', darkMode ? 'dark' : 'light')
    document.documentElement.classList.toggle('light', !darkMode)
  }, [userName, darkMode])

  const showToast = (message: string) => {
    setToast({ message, id: Date.now() })
  }

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!rawError.trim()) errors.rawError = 'Error code or stack trace is required'
    if (!errorSource.trim()) errors.errorSource = 'Source system is required'
    if (rawError.length > 2000) errors.rawError = 'Error message too long (max 2000 characters)'
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateForm()) return
    
    setIsProcessing(true)
    try {
      const systemPrompt = `You are an expert UX writer specializing in error message optimization. Convert technical error messages into ${selectedTone} tone user-friendly messages. 
Rules:
- Keep under 120 characters
- Use WCAG AA reading level (8th grade or lower)
- Be specific but avoid technical jargon
- For apologetic tone: use "we" statements and express regret
- For formal tone: be polite but direct
- For casual tone: be friendly but professional`
      
      const result = await askAI(`Convert this error to a user-friendly message: ${rawError}`, systemPrompt)
      
      const newError: ErrorItem = {
        id: crypto.randomUUID(),
        rawError,
        processedMessage: result,
        tone: selectedTone,
        source: errorSource,
        timestamp: new Date().toISOString(),
        status: 'completed'
      }
      
      setErrors(prev => [newError, ...prev])
      setRawError('')
      setErrorSource('')
      showToast('Error processed successfully')
    } catch (err) {
      showToast('Failed to process error with AI')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleDelete = (id: string) => {
    setErrors(prev => prev.filter(e => e.id !== id))
    showToast('Error removed from history')
  }

  const handleExport = () => {
    const data = JSON.stringify(errors, null, 2)
    navigator.clipboard.writeText(data)
    showToast('Error data copied to clipboard')
  }

  const filteredErrors = errors
    .filter(e => 
      e.rawError.toLowerCase().includes(searchQuery.toLowerCase()) || 
      e.processedMessage.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.source.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'date') return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      if (sortBy === 'tone') return a.tone.localeCompare(b.tone)
      if (sortBy === 'source') return a.source.localeCompare(b.source)
      return 0
    })

  const totalErrors = errors.length
  const completedErrors = errors.filter(e => e.status === 'completed').length
  const successRate = totalErrors > 0 ? Math.round((completedErrors / totalErrors) * 100) : 0
  
  const toneBreakdown = errors.reduce((acc, curr) => {
    acc[curr.tone] = (acc[curr.tone] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  const recentActivity = errors.slice(0, 5)

  if (loading) return <Skeleton />

  return (
    <div className="min-h-screen bg-bg-base">
      <nav className="sticky top-0 z-40 bg-bg-raised/80 backdrop-blur-md border-b border-border-default">
        <div className="max-w-6xl mx-auto px-4 h-12 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <h1 className="text-lg font-semibold tracking-tight text-text-primary">ErrorFluent</h1>
            <div className="flex items-center gap-1">
              {['home', 'dashboard', 'settings'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    'px-3 py-1.5 rounded-md text-sm font-medium transition-colors duration-150',
                    activeTab === tab 
                      ? 'bg-accent/10 text-accent' 
                      : 'text-text-secondary hover:text-text-primary hover:bg-bg-hover'
                  )}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-text-tertiary">{userName}</span>
            <div className="w-6 h-6 rounded-full bg-accent/20 flex items-center justify-center text-xs font-medium text-accent">
              {userName.charAt(0)}
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 py-6">
        {activeTab === 'home' && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-bg-raised border border-border-default rounded-lg p-6">
              <h2 className="text-base font-semibold text-text-primary mb-4">Process New Error</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-text-secondary mb-1.5">Source System</label>
                    <input
                      type="text"
                      value={errorSource}
                      onChange={(e) => setErrorSource(e.target.value)}
                      placeholder="e.g., Payment API, Auth Service"
                      className={cn(
                        'w-full h-9 px-3 rounded-md bg-bg-base border text-sm transition-all duration-150',
                        formErrors.errorSource 
                          ? 'border-error focus:ring-2 focus:ring-error/20' 
                          : 'border-border-default focus:border-accent focus:ring-2 focus:ring-accent/20'
                      )}
                    />
                    {formErrors.errorSource && (
                      <p className="mt-1.5 text-xs text-error">{formErrors.errorSource}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-text-secondary mb-1.5">Tone</label>
                    <select
                      value={selectedTone}
                      onChange={(e) => setSelectedTone(e.target.value as any)}
                      className="w-full h-9 px-3 rounded-md bg-bg-base border border-border-default text-sm focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all duration-150"
                    >
                      <option value="casual">Casual</option>
                      <option value="formal">Formal</option>
                      <option value="apologetic">Apologetic</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">Raw Error Code or Stack Trace</label>
                  <textarea
                    value={rawError}
                    onChange={(e) => setRawError(e.target.value)}
                    placeholder="e.g., TypeError: Cannot read property 'id' of undefined at UserProfile..."
                    rows={3}
                    className={cn(
                      'w-full px-3 py-2 rounded-md bg-bg-base border text-sm font-mono resize-none transition-all duration-150',
                      formErrors.rawError 
                        ? 'border-error focus:ring-2 focus:ring-error/20' 
                        : 'border-border-default focus:border-accent focus:ring-2 focus:ring-accent/20'
                    )}
                  />
                  {formErrors.rawError && (
                    <p className="mt-1.5 text-xs text-error">{formErrors.rawError}</p>
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-xs text-text-tertiary">{rawError.length}/2000 characters</p>
                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="h-9 px-4 rounded-md bg-accent text-white text-sm font-medium hover:bg-accent-hover active:scale-95 transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {isProcessing && (
                      <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                    )}
                    {isProcessing ? 'Processing...' : 'Transform Error'}
                  </button>
                </div>
              </form>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="flex-1 max-w-md">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search errors..."
                  className="w-full h-9 px-3 rounded-md bg-bg-raised border border-border-default text-sm focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all duration-150"
                />
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="h-9 px-3 rounded-md bg-bg-raised border border-border-default text-sm focus:border-accent transition-all duration-150"
                >
                  <option value="date">Sort by Date</option>
                  <option value="tone">Sort by Tone</option>
                  <option value="source">Sort by Source</option>
                </select>
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="h-9 px-3 rounded-md border border-border-default text-text-secondary hover:text-text-primary hover:bg-bg-hover transition-colors text-sm"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {filteredErrors.length === 0 ? (
              <div className="bg-bg-raised border border-border-default rounded-lg p-12 text-center">
                <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-bg-base flex items-center justify-center text-text-tertiary">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="text-sm font-medium text-text-primary mb-1">No errors found</h3>
                <p className="text-sm text-text-secondary mb-4">{searchQuery ? 'Try adjusting your search terms' : 'Process your first error to get started'}</p>
                {!searchQuery && (
                  <button
                    onClick={() => document.querySelector('textarea')?.focus()}
                    className="h-9 px-4 rounded-md bg-accent text-white text-sm font-medium hover:bg-accent-hover transition-colors"
                  >
                    Process Your First Error
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredErrors.map((error) => (
                  <ErrorCard key={error.id} error={error} onDelete={handleDelete} />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'dashboard' && (
          <div className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-bg-raised border border-border-default rounded-lg p-4">
                <p className="text-xs text-text-tertiary uppercase tracking-wider mb-1">Total Errors</p>
                <p className="text-2xl font-semibold text-text-primary">{totalErrors}</p>
                <p className="text-xs text-text-secondary mt-1">All time processed</p>
              </div>
              <div className="bg-bg-raised border border-border-default rounded-lg p-4">
                <p className="text-xs text-text-tertiary uppercase tracking-wider mb-1">Success Rate</p>
                <p className="text-2xl font-semibold text-success">{successRate}%</p>
                <p className="text-xs text-text-secondary mt-1">Successfully transformed</p>
              </div>
              <div className="bg-bg-raised border border-border-default rounded-lg p-4">
                <p className="text-xs text-text-tertiary uppercase tracking-wider mb-1">Avg Response</p>
                <p className="text-2xl font-semibold text-accent">1.2s</p>
                <p className="text-xs text-text-secondary mt-1">AI processing time</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-bg-raised border border-border-default rounded-lg p-4">
                <h3 className="text-sm font-semibold text-text-primary mb-4">Tone Distribution</h3>
                <div className="space-y-3">
                  {Object.entries(toneBreakdown).map(([tone, count]) => (
                    <div key={tone} className="flex items-center gap-3">
                      <span className="text-xs text-text-secondary w-16 capitalize">{tone}</span>
                      <div className="flex-1 h-2 bg-bg-base rounded-full overflow-hidden">
                        <div 
                          className={cn(
                            'h-full rounded-full',
                            tone === 'formal' ? 'bg-blue-500' : tone === 'casual' ? 'bg-green-500' : 'bg-amber-500'
                          )}
                          style={{ width: `${(count / totalErrors) * 100}%` }}
                        />
                      </div>
                      <span className="text-xs text-text-tertiary w-8 text-right">{count}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-bg-raised border border-border-default rounded-lg p-4">
                <h3 className="text-sm font-semibold text-text-primary mb-4">Recent Activity</h3>
                <div className="space-y-3">
                  {recentActivity.length === 0 ? (
                    <p className="text-sm text-text-tertiary">No recent activity</p>
                  ) : (
                    recentActivity.map((item) => (
                      <div key={item.id} className="flex items-center justify-between py-2 border-b border-border-default last:border-0">
                        <div>
                          <p className="text-sm text-text-primary truncate max-w-[200px]">{item.source}</p>
                          <p className="text-xs text-text-tertiary">{new Date(item.timestamp).toLocaleDateString()}</p>
                        </div>
                        <span className={cn(
                          'text-xs px-2 py-0.5 rounded border',
                          item.tone === 'formal' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                          item.tone === 'casual' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                          'bg-amber-500/10 text-amber-400 border-amber-500/20'
                        )}>
                          {item.tone}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="max-w-2xl animate-fade-in">
            <div className="bg-bg-raised border border-border-default rounded-lg p-6 space-y-6">
              <div>
                <h2 className="text-base font-semibold text-text-primary mb-4">Preferences</h2>
                <div className="space-y-4">
                  <div className="flex items-center justify-between py-3 border-b border-border-default">
                    <div>
                      <p className="text-sm font-medium text-text-primary">Dark Mode</p>
                      <p className="text-xs text-text-secondary">Use dark theme throughout the app</p>
                    </div>
                    <button
                      onClick={() => setDarkMode(!darkMode)}
                      className={cn(
                        'w-11 h-6 rounded-full transition-colors duration-200 relative',
                        darkMode ? 'bg-accent' : 'bg-bg-overlay'
                      )}
                    >
                      <span className={cn(
                        'absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform duration-200',
                        darkMode ? 'translate-x-5' : 'translate-x-0'
                      )} />
                    </button>
                  </div>
                  
                  <div className="py-3 border-b border-border-default">
                    <label className="block text-sm font-medium text-text-primary mb-1.5">Display Name</label>
                    <input
                      type="text"
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      className="w-full max-w-xs h-9 px-3 rounded-md bg-bg-base border border-border-default text-sm focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all duration-150"
                    />
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-base font-semibold text-text-primary mb-4">Data Management</h2>
                <div className="flex items-center gap-3">
                  <button
                    onClick={handleExport}
                    className="h-9 px-4 rounded-md border border-border-strong text-text-primary text-sm font-medium hover:bg-bg-hover transition-colors"
                  >
                    Export Data
                  </button>
                  <button
                    onClick={() => {
                      if (confirm('Clear all error history?')) {
                        setErrors([])
                        showToast('All data cleared')
                      }
                    }}
                    className="h-9 px-4 rounded-md border border-error/30 text-error text-sm font-medium hover:bg-error/10 transition-colors"
                  >
                    Clear History
                  </button>
                </div>
              </div>

              <div className="pt-4 border-t border-border-default">
                <p className="text-xs text-text-tertiary">ErrorFluent v1.0 • Next.js 14 App Router</p>
              </div>
            </div>
          </div>
        )}
      </main>

      {toast && (
        <Toast 
          message={toast.message} 
          onClose={() => setToast(null)} 
        />
      )}
    </div>
  )
}