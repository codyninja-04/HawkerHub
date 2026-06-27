import { MenuManager } from '@/components/stall/MenuManager'
import { DEMO_STALL_ID } from '@/lib/demo'

export const dynamic = 'force-dynamic'

export default function MenuPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900">Menu</h1>
        <p className="text-sm text-gray-500">
          Toggle items on or off as you run out through the day.
        </p>
      </div>
      <MenuManager stallId={DEMO_STALL_ID} />
    </div>
  )
}
