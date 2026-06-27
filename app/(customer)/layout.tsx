import { BottomNav } from '@/components/layout/BottomNav'
import { ServiceWorkerRegister } from '@/components/layout/ServiceWorkerRegister'

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-background">
      <ServiceWorkerRegister />
      <main className="mx-auto max-w-2xl pb-20">{children}</main>
      <BottomNav />
    </div>
  )
}
