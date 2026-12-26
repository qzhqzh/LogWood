import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { isAdminSession } from '@/lib/authz'
import { prisma } from '@/lib/prisma'
import { encodeArticleSlug, listArticles } from '@/modules/article'
import { LearningEntry } from './ui/entry'
import { Folio, IssueHeading, PrintDate } from '@/components/folio/shell'
import s from '@/components/folio/folio.module.css'

export const metadata: Metadata = {
  title: { absolute: 'Blog — LogWood' },
  description: '秦写 AI、设计与个人实践的文章和短札。',
  alternates: { canonical: '/articles' },
}

const issueSlug = 'ai-coding中的-粗-与-细'
const pageSize = 10

function archiveLink(column: string, page = 1) {
  const params = new URLSearchParams()
  if (column !== 'all') params.set('column',column)
  if (page > 1) params.set('page',String(page))
  return '/articles' + (params.size ? '?' + params : '') + '#archive'
}

export default async function JournalIndex({ searchParams }: { searchParams: { column?: string; page?: string } }) {
  const selected = typeof searchParams.column === 'string' && searchParams.column.trim() || 'all'
  const page = Number(searchParams.page || 1)
  if (!Number.isSafeInteger(page) || page < 1 || page > 100000) notFound()
  const columnId = selected === 'all' ? undefined : selected === 'unassigned' ? null : selected
  const [result, columns, loose, feature, session] = await Promise.all([
    listArticles({page,pageSize,columnId}),
    prisma.articleColumn.findMany({where:{articles:{some:{status:'published'}}},select:{id:true,name:true},orderBy:{createdAt:'asc'}}),
    prisma.article.count({where:{status:'published',columnId:null}}),
    page === 1 && selected === 'all' ? prisma.article.findFirst({
      where:{slug:issueSlug,status:'published'}, select:{title:true,slug:true,excerpt:true,publishedAt:true,createdAt:true,column:{select:{name:true}}},
    }) : null,
    getServerSession(authOptions),
  ])
  if (columnId && !columns.some(c=>c.id === columnId)) notFound()
  const pages = Math.ceil(result.total/pageSize)
  if (page > Math.max(1,pages)) notFound()
  const filters = [{id:'all',name:'全部'},...columns,...(loose ? [{id:'unassigned',name:'其他文章'}] : [])]
  return <Folio current="Blog">
    <IssueHeading title="Blog"><Link href="/about" className={s.byline} aria-label="关于作者秦">秦</Link></IssueHeading>
    {feature && <section className={s.feature} aria-labelledby="cover-title">
      <Link tabIndex={-1} aria-hidden="true" href={'/articles/'+encodeArticleSlug(feature.slug)} className={s.plate}>
        <Image src="/folio/end-grain.webp" alt="" width={1300} height={866} decoding="sync" priority unoptimized />
      </Link>
      <div className={s.coverText}>
        <div className={s.meta}>{feature.column?.name || '文章'} <span className={s.dot}>·</span> <PrintDate date={feature.publishedAt || feature.createdAt} /></div>
        <h2 id="cover-title"><Link href={'/articles/'+encodeArticleSlug(feature.slug)}>{feature.title.endsWith('粗 与 细') ? <>{feature.title.slice(0,-5)}<span className={s.coverPhrase}>{feature.title.slice(-5)}</span></> : feature.title}</Link></h2>
        {feature.excerpt && <p className={s.coverDeck}>{feature.excerpt}</p>}
        <Link className={s.read} href={'/articles/'+encodeArticleSlug(feature.slug)}>阅读全文 <span aria-hidden="true">↗</span></Link>
      </div>
    </section>}
    <LearningEntry />
    <section className={s.archive} id="archive" aria-labelledby="archive-title">
      <div className={s.archiveTop}><h2 className={s.sectionTitle} id="archive-title">文章</h2>
        <nav aria-label="按专栏筛选" className={s.filters}>{filters.map(c =>
          <Link key={c.id} href={archiveLink(c.id)} aria-current={selected === c.id ? 'page' : undefined}>{c.name}</Link>
        )}</nav>
      </div>
      {result.articles.map(article=><Link key={article.id} className={s.articleRow} href={'/articles/'+encodeArticleSlug(article.slug)} prefetch={false}>
        <PrintDate date={article.publishedAt || article.createdAt}/><h3>{article.title}</h3>
        <span className={s.rowColumn}>{article.column?.name}</span><span className={s.rowArrow} aria-hidden="true">↗</span>
      </Link>)}
      {!result.total && <p className={s.deck}>这里还没有已发表的文章。</p>}
      {pages > 1 && <nav aria-label="文章翻页" className={s.pager}>
        <span>第 {page} / {pages} 页</span><div>
          {page > 1 && <Link href={archiveLink(selected,page-1)}>← 上一页</Link>}
          {page < pages && <Link href={archiveLink(selected,page+1)}>下一页 →</Link>}
        </div>
      </nav>}
      {isAdminSession(session) && <div className={s.deskLinks}><Link href="/articles/desk">作者书桌 ↗</Link></div>}
    </section>
  </Folio>
}
