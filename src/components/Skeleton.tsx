'use client'

export function Skeleton() {
  return (
    <div className="min-h-screen bg-bg-base p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="h-12 w-48 skeleton rounded-lg" />
        <div className="flex gap-4">
          <div className="h-10 w-32 skeleton rounded-lg" />
          <div className="h-10 w-32 skeleton rounded-lg" />
          <div className="h-10 w-32 skeleton rounded-lg" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-40 skeleton rounded-lg" />
          ))}
        </div>
      </div>
    </div>
  )
}