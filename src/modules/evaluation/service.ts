import { EvaluationStatus } from '@prisma/client'
import type { EvaluationProtocol, Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import type { ReviewSubjectType } from '@/modules/review/constants'

export type EvaluationSubjectType = ReviewSubjectType

export interface EvaluationQuery {
  subjectType?: EvaluationSubjectType
  subjectId?: string
  protocol?: EvaluationProtocol
  status?: EvaluationStatus
  page?: number
  pageSize?: number
  includeDrafts?: boolean
}

function subjectWhere(subjectType: EvaluationSubjectType, subjectId: string): Prisma.EvaluationWhereInput {
  if (subjectType === 'target') return { targetId: subjectId }
  if (subjectType === 'skill') return { skillId: subjectId }
  if (subjectType === 'app') return { appId: subjectId }
  return { candidateId: subjectId }
}

function evaluationInclude() {
  return {
    author: { select: { id: true, name: true, avatarUrl: true } },
    target: { select: { id: true, name: true, slug: true, type: true } },
    skill: { select: { id: true, title: true, slug: true } },
    app: { select: { id: true, title: true, slug: true } },
    candidate: { select: { id: true, title: true, slug: true } },
  } as const
}

export async function listEvaluations(query: EvaluationQuery = {}) {
  const {
    subjectType,
    subjectId,
    protocol,
    status,
    page = 1,
    pageSize = 20,
    includeDrafts = false,
  } = query

  const where: Prisma.EvaluationWhereInput = {
    ...(!includeDrafts ? { status: EvaluationStatus.published } : status ? { status } : {}),
    ...(protocol ? { protocol } : {}),
    ...(subjectType && subjectId ? subjectWhere(subjectType, subjectId) : {}),
  }
  const safePageSize = Math.max(1, Math.min(pageSize, 100))

  const [evaluations, total] = await Promise.all([
    prisma.evaluation.findMany({
      where,
      include: evaluationInclude(),
      orderBy: [{ testedAt: 'desc' }, { updatedAt: 'desc' }],
      skip: (Math.max(page, 1) - 1) * safePageSize,
      take: safePageSize,
    }),
    prisma.evaluation.count({ where }),
  ])

  return { evaluations, total }
}
