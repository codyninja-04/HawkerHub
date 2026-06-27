import { QueueDashboard } from '@/components/stall/QueueDashboard'
import { getStall } from '@/lib/data'
import { DEMO_STALL_ID } from '@/lib/demo'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const stall = await getStall(DEMO_STALL_ID)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900">
          {stall?.name ?? 'Live queue'}
        </h1>
        <p className="text-sm text-gray-500">
          {stall?.unit_number ? `${stall.unit_number} · ` : ''}Live order board.
          Mark each order as you go.
        </p>
      </div>

      <QueueDashboard stallId={DEMO_STALL_ID} />
    </div>
  )
}
