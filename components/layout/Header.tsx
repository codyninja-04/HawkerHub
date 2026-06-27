import Link from 'next/link'

export function Header({
  title,
  back,
  subtitle,
}: {
  title?: string
  back?: string
  subtitle?: string
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-orange-100 bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-2xl items-center gap-3 px-4">
        {back ? (
          <Link
            href={back}
            aria-label="Go back"
            className="flex h-9 w-9 items-center justify-center rounded-full text-gray-600 hover:bg-orange-100"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        ) : (
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl">🍜</span>
            <span className="text-lg font-extrabold tracking-tight text-primary">
              HawkerHub
            </span>
          </Link>
        )}
        {title && (
          <div className="min-w-0">
            <h1 className="truncate text-base font-bold text-gray-900">{title}</h1>
            {subtitle && (
              <p className="truncate text-xs text-gray-500">{subtitle}</p>
            )}
          </div>
        )}
      </div>
    </header>
  )
}
