import type { ReactNode } from 'react'
import { Folio } from '@/components/folio/shell'

export default function LearningLayout({ children }: { children: ReactNode }) {
  return <Folio current="Blog">{children}</Folio>
}
