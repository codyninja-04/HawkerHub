'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const links = [
  { href: '/dashboard', label: 'Queue' },
  { href: '/menu', label: 'Menu' },
  { href: '/settings', label: 'Settings' },
]

export function StallNav() {
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-30 border-b border-gray-200 bg-surface">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/dashboard" className="flex items-center gap-2">
          <span className="text-xl">🍜</span>
          <span className="font-extrabold text-gray-900">HawkerHub</span>
          <span className="rounded-full bg-orange-50 px-2 py-0.5 text-xs font-bold text-primary">
            Stall
          </span>
        </Link>
        <nav className="flex items-center gap-1">
          {links.map((link) => {
            const active = pathname.startsWith(link.href)
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  active
                    ? 'bg-primary text-white'
                    : 'text-gray-500 hover:bg-gray-100'
                }`}
              >
                {link.label}
              </Link>
            )
          })}
        </nav>
      </div>
    </header>
  )
}
