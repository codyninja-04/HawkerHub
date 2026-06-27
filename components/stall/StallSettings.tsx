'use client'

import { useState } from 'react'
import type { Stall } from '@/lib/types'

function Toggle({
  on,
  onChange,
  label,
  hint,
}: {
  on: boolean
  onChange: (v: boolean) => void
  label: string
  hint: string
}) {
  return (
    <div className="flex items-center justify-between rounded-2xl bg-surface p-4 ring-1 ring-gray-100">
      <div>
        <p className="font-bold text-gray-900">{label}</p>
        <p className="text-sm text-gray-500">{hint}</p>
      </div>
      <button
        onClick={() => onChange(!on)}
        aria-pressed={on}
        className={`relative h-8 w-14 rounded-full transition ${
          on ? 'bg-queue-green' : 'bg-gray-300'
        }`}
      >
        <span
          className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition ${
            on ? 'left-7' : 'left-1'
          }`}
        />
      </button>
    </div>
  )
}

export function StallSettings({ stall }: { stall: Stall | null }) {
  const [isOpen, setIsOpen] = useState(stall?.is_open ?? false)
  const [accepting, setAccepting] = useState(stall?.is_accepting_orders ?? false)
  const [prep, setPrep] = useState(stall?.avg_prep_minutes ?? 10)

  return (
    <div className="space-y-4">
      <Toggle
        on={isOpen}
        onChange={setIsOpen}
        label="Stall is open"
        hint="Customers can see your stall in the directory."
      />
      <Toggle
        on={accepting}
        onChange={setAccepting}
        label="Accepting orders"
        hint="Turn off to pause the queue without closing the stall."
      />

      <div className="rounded-2xl bg-surface p-4 ring-1 ring-gray-100">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-bold text-gray-900">Average prep time</p>
            <p className="text-sm text-gray-500">
              Used to estimate wait times for customers.
            </p>
          </div>
          <span className="tabular text-2xl font-extrabold text-primary">
            {prep}m
          </span>
        </div>
        <input
          type="range"
          min={2}
          max={30}
          value={prep}
          onChange={(e) => setPrep(Number(e.target.value))}
          className="mt-4 w-full accent-primary"
        />
      </div>

      <div className="rounded-2xl bg-surface p-4 ring-1 ring-gray-100">
        <p className="mb-2 font-bold text-gray-900">Stall details</p>
        <dl className="space-y-1 text-sm">
          <div className="flex justify-between">
            <dt className="text-gray-500">Name</dt>
            <dd className="font-semibold text-gray-800">{stall?.name ?? '—'}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Unit</dt>
            <dd className="font-semibold text-gray-800">
              {stall?.unit_number ?? '—'}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Billing</dt>
            <dd className="font-semibold text-gray-800">
              $0.30 per completed order
            </dd>
          </div>
        </dl>
      </div>

      <button className="w-full rounded-2xl bg-primary py-3.5 font-bold text-white transition hover:bg-primary-dark">
        Save changes
      </button>
      <p className="text-center text-xs text-gray-400">
        Connect Supabase to persist these settings across devices.
      </p>
    </div>
  )
}
