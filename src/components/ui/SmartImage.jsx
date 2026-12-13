import { useState } from 'react'

/**
 * Renders an image with a resilient architectural dark-shade wireframe fallback
 * if storage URL is unconfigured or the asset fails to load.
 */
export default function SmartImage({
  src,
  alt = '',
  title = 'Preview',
  subtitle = '',
  tags = [],
  className = '',
  loading = 'lazy',
  decoding = 'async',
  fetchPriority,
}) {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt || title}
        className={`relative flex flex-col justify-between overflow-hidden bg-bg2 p-5 text-fg sm:p-6 ${className}`}
        style={{
          backgroundImage:
            'linear-gradient(to right, var(--line) 1px, transparent 1px), linear-gradient(to bottom, var(--line) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      >
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-muted">{subtitle || 'SYSTEM PREVIEW'}</span>
          <span className="rounded-full border border-line bg-surface px-2.5 py-0.5 font-mono text-[10px] text-shade">LIVE UI</span>
        </div>

        <div className="my-auto py-3">
          <p className="font-display text-xl font-bold tracking-tight text-fg sm:text-2xl">{title}</p>
          <div className="mt-4 grid grid-cols-3 gap-2">
            <span className="h-2 rounded-full bg-surface" />
            <span className="col-span-2 h-2 rounded-full bg-line-strong/40" />
            <span className="col-span-2 h-12 rounded-xl border border-line bg-card" />
            <span className="h-12 rounded-xl border border-line bg-surface" />
          </div>
        </div>

        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {tags.slice(0, 4).map((t) => (
              <span key={t} className="rounded-full border border-line bg-surface px-2.5 py-0.5 text-[10px] text-shade">
                {t}
              </span>
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding={decoding}
      fetchPriority={fetchPriority}
      onError={() => setFailed(true)}
      className={className}
    />
  )
}
