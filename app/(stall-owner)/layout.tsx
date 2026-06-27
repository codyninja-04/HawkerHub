import { StallNav } from '@/components/stall/StallNav'

export default function StallOwnerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-[#F3F4F6]">
      <StallNav />
      <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
    </div>
  )
}
