import { StallSettings } from '@/components/stall/StallSettings'
import { getStall } from '@/lib/data'
import { DEMO_STALL_ID } from '@/lib/demo'

export const dynamic = 'force-dynamic'

export default async function SettingsPage() {
  const stall = await getStall(DEMO_STALL_ID)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900">Settings</h1>
        <p className="text-sm text-gray-500">
          Control your stall status and how customers see your queue.
        </p>
      </div>
      <StallSettings stall={stall} />
    </div>
  )
}
