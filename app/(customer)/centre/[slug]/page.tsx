import { notFound } from 'next/navigation'
import { Header } from '@/components/layout/Header'
import { StallCard } from '@/components/customer/StallCard'
import { getCentreBySlug, getStallsForCentre } from '@/lib/data'

export const dynamic = 'force-dynamic'

export default async function CentrePage({
  params,
}: {
  params: { slug: string }
}) {
  const centre = await getCentreBySlug(params.slug)
  if (!centre) notFound()

  const stalls = await getStallsForCentre(centre.id)
  const openCount = stalls.filter((s) => s.is_open && s.is_accepting_orders).length

  return (
    <>
      <Header title={centre.name} subtitle={centre.address} back="/" />

      <div className="px-4">
        <div className="flex h-32 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-100 to-amber-50 text-6xl">
          🏬
        </div>

        <div className="flex items-center justify-between py-4">
          <h2 className="text-lg font-extrabold text-gray-900">
            {stalls.length} stalls
          </h2>
          <span className="text-sm font-semibold text-queue-green">
            {openCount} open now
          </span>
        </div>

        {stalls.length === 0 ? (
          <p className="py-12 text-center text-sm text-gray-400">
            No stalls listed at this centre yet.
          </p>
        ) : (
          <div className="space-y-3 pb-6">
            {stalls.map((stall) => (
              <StallCard key={stall.id} stall={stall} />
            ))}
          </div>
        )}
      </div>
    </>
  )
}
