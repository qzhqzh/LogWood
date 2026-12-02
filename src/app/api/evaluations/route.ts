import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { EvaluationProtocol, EvaluationStatus } from '@prisma/client'
import { z } from 'zod'
import { authOptions } from '@/lib/auth'
import { isAdminSession } from '@/lib/authz'
import { parsePage, parsePageSize } from '@/lib/safe-parse'
import { listEvaluations } from '@/modules/evaluation'

export const dynamic = 'force-dynamic'

const subjectTypeSchema = z.enum(['target', 'skill', 'app', 'candidate'])

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const admin = searchParams.get('admin') === '1'
    const subjectTypeRaw = searchParams.get('subjectType')
    const subjectId = searchParams.get('subjectId') || undefined
    const protocolRaw = searchParams.get('protocol')
    const statusRaw = searchParams.get('status')

    if (admin) {
      const session = await getServerSession(authOptions)
      if (!session?.user?.id || !isAdminSession(session)) {
        return NextResponse.json({ error: 'ERR_FORBIDDEN' }, { status: 403 })
      }
    }

    const subjectType = subjectTypeRaw ? subjectTypeSchema.parse(subjectTypeRaw) : undefined
    const protocol = protocolRaw ? z.nativeEnum(EvaluationProtocol).parse(protocolRaw) : undefined
    const status = statusRaw ? z.nativeEnum(EvaluationStatus).parse(statusRaw) : undefined

    const result = await listEvaluations({
      subjectType,
      subjectId,
      protocol,
      status,
      includeDrafts: admin,
      page: parsePage(searchParams.get('page')),
      pageSize: parsePageSize(searchParams.get('pageSize')),
    })

    return NextResponse.json(result)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'ERR_EVALUATION_VALIDATION', details: error.errors }, { status: 400 })
    }
    console.error('Evaluation API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

function retired() {
  return NextResponse.json({ error: 'ERR_EVALUATIONS_RETIRED' }, { status: 410 })
}

export { retired as POST, retired as PATCH }
