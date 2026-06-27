import { NextRequest, NextResponse } from 'next/server'
import { getStallsForCentre } from '@/lib/data'

export const dynamic = 'force-dynamic'

// GET /api/stalls?centre_id=<id> — stalls for a hawker centre
export async function GET(request: NextRequest) {
  const centreId = request.nextUrl.searchParams.get('centre_id')
  if (!centreId) {
    return NextResponse.json({ error: 'centre_id is required' }, { status: 400 })
  }
  const stalls = await getStallsForCentre(centreId)
  return NextResponse.json(stalls)
}
