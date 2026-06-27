'use client'

import type { Order, OrderStatus } from '@/lib/types'
import { timeAgo, formatSGD } from '@/lib/format'
import { ReadyButton } from './ReadyButton'

const borderByStatus: Record<string, string> = {
  placed: 'border-l-queue-amber',
  accepted: 'border-l-queue-amber',
  preparing: 'border-l-blue-500',
  ready: 'border-l-queue-green',
  collected: 'border-l-gray-300',
  cancelled: 'border-l-gray-300',
}

const numberColor: Record<string, string> = {
  placed: 'text-queue-amber',
  accepted: 'text-queue-amber',
  preparing: 'text-blue-600',
  ready: 'text-queue-green',
  collected: 'text-gray-400',
  cancelled: 'text-gray-400',
}

export function OrderTicket({
  order,
  onStatus,
}: {
  order: Order
  onStatus: (id: string, status: OrderStatus) => void
}) {
  return (
    <div
      className={`rounded-2xl border-l-8 bg-[#F9FAFB] p-4 shadow-sm ${
        borderByStatus[order.status] ?? 'border-l-gray-300'
      }`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-gray-400">
            Queue
          </p>
          <p
            className={`tabular leading-none ${numberColor[order.status]}`}
            style={{ fontSize: '44px', fontWeight: 900 }}
          >
            {order.queue_number}
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm font-semibold text-gray-500">
            {timeAgo(order.status_updated_at)}
          </p>
          <p className="tabular mt-1 text-sm font-bold text-gray-700">
            {formatSGD(order.total_amount)}
          </p>
          <p className="text-xs text-gray-400">
            {order.payment_method === 'cash' ? 'Pay at stall' : 'Paid'}
          </p>
        </div>
      </div>

      <div className="mt-3 space-y-1 border-t border-gray-200 pt-3">
        {order.items.map((item, idx) => (
          <div key={idx} className="text-sm">
            <span className="font-bold text-gray-900">{item.qty}×</span>{' '}
            <span className="text-gray-800">{item.name}</span>
            {item.customizations &&
              Object.keys(item.customizations).length > 0 && (
                <span className="text-gray-500">
                  {' '}
                  ({Object.values(item.customizations).join(', ')})
                </span>
              )}
          </div>
        ))}
      </div>

      <div className="mt-4 space-y-2">
        {(order.status === 'placed' || order.status === 'accepted') && (
          <ReadyButton
            orderId={order.id}
            nextStatus="preparing"
            label="Start preparing"
            variant="primary"
            onDone={(s) => onStatus(order.id, s)}
          />
        )}
        {order.status === 'preparing' && (
          <ReadyButton
            orderId={order.id}
            nextStatus="ready"
            label="Mark as ready"
            variant="green"
            onDone={(s) => onStatus(order.id, s)}
          />
        )}
        {order.status === 'ready' && (
          <ReadyButton
            orderId={order.id}
            nextStatus="collected"
            label="Mark collected"
            variant="ghost"
            onDone={(s) => onStatus(order.id, s)}
          />
        )}
      </div>
    </div>
  )
}
