import { NextResponse } from 'next/server'
import { getCentres } from '@/lib/data'

export const dynamic = 'force-dynamic'

export async function GET() {
  const centres = await getCentres()
  return NextResponse.json(centres)
}
