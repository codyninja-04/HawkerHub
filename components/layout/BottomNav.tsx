'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const tabs = [
  {
    href: '/',
    label: 'Explore',
    icon: (
      <path d="M3 9.5L12 3l9 6.5V21a1 1 0 0 1-1 1h-5v-7h-6v7H4a1 1 0 0 1-1-1V9.5z" />
    ),
  },
  {
    href: '/profile',
    label: 'Orders',
    icon: (
      <path d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM8 12h8M8 16h6" />
    ),
  },
]

export function BottomNav() {
  const pathname = usePathname()

  // Hide on pages that own the bottom of the screen (cart bar, order actions).
  if (pathname.startsWith('/stall/') || pathname.startsWith('/order/')) {
    return null
  }

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-orange-100 bg-surface/95 backdrop-blur">
      <div className="mx-auto flex max-w-2xl items-stretch justify-around">
        {tabs.map((tab) => {
          const active =
            tab.href === '/'
              ? pathname === '/' || pathname.startsWith('/centre') || pathname.startsWith('/stall')
              : pathname.startsWith(tab.href)
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-1 flex-col items-center gap-1 py-2.5 text-xs font-semibold transition-colors ${
                active ? 'text-primary' : 'text-gray-400'
              }`}
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {tab.icon}
              </svg>
              {tab.label}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
