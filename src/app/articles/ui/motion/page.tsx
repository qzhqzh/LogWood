import type { Metadata } from 'next'
import { motionUrl } from '../routes'
import { MotionLab } from './motion-lab'

export const metadata: Metadata = {
  title: { absolute: '动效实验室 — LogWood' },
  description: '并排比较按钮、菜单、表单和指针的原版与优化版，试用每项交互并阅读复用代码。',
  alternates: { canonical: motionUrl },
}

export default function MotionPage() {
  return <MotionLab />
}
