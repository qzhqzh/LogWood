import Link from 'next/link'
import { getServerSession } from 'next-auth'
import { notFound } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { isAdminSession } from '@/lib/authz'
import { Folio, IssueHeading } from '@/components/folio/shell'
import s from '@/components/folio/folio.module.css'

export const metadata = { title: { absolute: '作者书桌 — LogWood' }, robots: { index: false, follow: false } }

export default async function Desk() {
  if (!isAdminSession(await getServerSession(authOptions))) notFound()
  return <Folio current="Blog"><IssueHeading title="书桌" />
    <section className={s.projects}><h2 className={s.sectionTitle}>预选兴趣池</h2>
      <Link className={s.projectRow} href="/candidates/manage"><h3>收集箱</h3><p>查看和整理候选条目。</p><span>↗</span></Link>
      <Link className={s.projectRow} href="/awesome"><h3>Awesome</h3><p>翻阅已收藏的外部项目。</p><span>↗</span></Link>
      <Link className={s.read} href="/articles/manage">管理文章 ↗</Link>
    </section></Folio>
}
