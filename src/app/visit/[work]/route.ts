import { NextRequest, NextResponse } from 'next/server'
import { getSiteUrl } from '@/shared/seo'

const exhibits = new Set(['tidepool','reverie','vesper'])

export function GET(request: NextRequest, { params }: { params: { work: string } }) {
  if (!exhibits.has(params.work)) return new Response(null, { status: 404 })
  const site = new URL(getSiteUrl())
  const host = request.headers.get('host')?.split(':')[0]
  if (host === 'localhost' || host === '127.0.0.1') site.hostname = host
  const exhibitsUrl = new URL(process.env.EXHIBITION_URL || 'http://'+site.hostname+':8176')
  return NextResponse.redirect(new URL('/'+params.work+'/', exhibitsUrl))
}
