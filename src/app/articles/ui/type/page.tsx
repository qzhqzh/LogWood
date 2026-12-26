import type { Metadata } from 'next'
import { typeUrl } from '../routes'
import { TypeLab } from './type-lab'

export const metadata: Metadata = {
  title: { absolute: '字体排版实验 — LogWood' },
  description: '调整行宽、字体、数字单位与标题的排版，使用同一份文字在浏览器中比较效果。',
  alternates: { canonical: typeUrl },
}

export default function TypographyPage() {
  return <TypeLab />
}
