import { notFound } from 'next/navigation'
import { Header } from '@/components/layout/Header'
import { MenuGrid } from '@/components/customer/MenuGrid'
import { QueueBadge } from '@/components/customer/QueueBadge'
import { getStall, getMenu, getCentreBySlug } from '@/lib/data'

export const dynamic = 'force-dynamic'

export default async function StallPage({
  params,
}: {
  params: { id: string }
}) {
  const stall = await getStall(params.id)
  if (!stall) notFound()

  const menu = await getMenu(stall.id)

  return (
    <>
      <Header title={stall.name} subtitle={stall.unit_number ?? undefined} back="/" />

      <div className="px-4 pt-4">
        <div className="overflow-hidden rounded-2xl bg-surface shadow-sm ring-1 ring-orange-100">
          <div className="flex h-32 items-center justify-center bg-gradient-to-br from-orange-100 to-amber-50 text-6xl">
            🍲
          </div>
          <div className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h1 className="text-xl font-extrabold text-gray-900">
                  {stall.name}
                </h1>
                {stall.description && (
                  <p className="mt-1 text-sm text-gray-500">
                    {stall.description}
                  </p>
                )}
              </div>
            </div>
            <div className="mt-3 flex items-center gap-3">
              <QueueBadge
                stallId={stall.id}
                initialWait={stall.estimated_wait_minutes}
                isOpen={stall.is_open && stall.is_accepting_orders}
              />
              <span className="text-xs text-gray-500">
                Avg prep ~{stall.avg_prep_minutes} min
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-2">
        <MenuGrid items={menu} stall={stall} />
      </div>
    </>
  )
}
