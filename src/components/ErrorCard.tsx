'use client'

import { useState } from 'react'
import { formatDate } from '@/lib/utils'

interface ErrorItem {
  id: string
  rawError: string
  processedMessage: string
  tone: string
  source: string
  timestamp: string
  status: string
}

interface ErrorCardProps {
  error: ErrorItem
  onDelete: (id: string) => void
}

export function ErrorCard({ error, onDelete }: ErrorCardProps) {
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = () => {
    setIsDeleting(true)
    setTimeout(() => {
      onDelete(error.id)
    }, 200)
  }

  const toneColors: Record<string, string> = {
    formal: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    casual: 'bg-green-500/10 text-green-400 border-green-500/20',
    apologetic: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  }

  return (
    <div
      className={`bg-bg-raised border border-border-default rounded-lg p-4 transition-all duration-200 hover:border-border-strong hover:bg-bg-hover ${
        isDeleting ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
      }`}
    >
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex items-center gap-2">
          <span className={`text-xs font-medium px-2 py-1 rounded border ${toneColors[error.tone] || toneColors.casual}`}>
            {error.tone}
          </span>
          <span className="text-xs text-text-tertiary font-mono">{error.source}</span>
        </div>
        <button
          onClick={handleDelete}
          className="text-text-tertiary hover:text-error transition-colors p-1 rounded hover:bg-error/10"
          title="Delete"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
      
      <div className="space-y-3">
        <div>
          <p className="text-xs text-text-tertiary uppercase tracking-wider mb-1">Raw Error</p>
          <p className="text-sm text-text-secondary font-mono bg-bg-base rounded px-2 py-1.5 border border-border-default line-clamp-2">
            {error.rawError}
          </p>
        </div>
        
        <div>
          <p className="text-xs text-text-tertiary uppercase tracking-wider mb-1">User Message</p>
          <p className="text-sm text-text-primary leading-relaxed">{error.processedMessage}</p>
        </div>
      </div>
      
      <div className="mt-4 pt-3 border-t border-border-default flex items-center justify-between">
        <span className="text-xs text-text-tertiary">{formatDate(error.timestamp)}</span>
        <span className="text-xs text-success flex items-center gap-1">
          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          Processed
        </span>
      </div>
    </div>
  )
}