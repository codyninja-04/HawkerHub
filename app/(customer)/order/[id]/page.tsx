import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Header } from '@/components/layout/Header'
import { OrderTracker } from '@/components/customer/OrderTracker'
import { getOrder } from '@/lib/orders'
import { getStall } from '@/lib/data'

export const dynamic = 'force-dynamic'

export default async function OrderPage({
  params,
}: {
  params: { id: string }
}) {
  const order = await getOrder(params.id)
  if (!order) notFound()

  const stall = await getStall(order.stall_id)

  return (
    <>
      <Header title="Your order" back="/" />
      <OrderTracker order={order} stall={stall} />
      <div className="px-4 pb-10 text-center">
        <Link
          href="/"
          className="text-sm font-semibold text-primary hover:underline"
        >
          Back to hawker centres
        </Link>
      </div>
    </>
  )
}
