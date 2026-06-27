import { NextRequest, NextResponse } from 'next/server'
import { getMenu } from '@/lib/data'

export const dynamic = 'force-dynamic'

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const menu = await getMenu(params.id)
  return NextResponse.json(menu)
}
