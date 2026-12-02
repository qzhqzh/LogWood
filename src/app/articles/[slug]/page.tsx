import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { getServerSession } from 'next-auth'
import { notFound } from 'next/navigation'
import { ArticleStatus } from '@prisma/client'
import { decodeArticleSlug, encodeArticleSlug, getArticleBySlug, increaseArticleView } from '@/modules/article'
import { printContent } from '@/modules/article/print-content'
import { Folio, PrintDate } from '@/components/folio/shell'
import s from '@/components/folio/folio.module.css'
import { authOptions } from '@/lib/auth'
import { isAdminSession } from '@/lib/authz'
import { ArticleEngagement } from '@/components/article-engagement'
import { JsonLd } from '@/components/json-ld'
import { AiAttribution } from '@/components/ai-attribution'
import { ArticleProvenance } from '@/components/article-provenance'
import {
  buildArticleJsonLd,
  buildBreadcrumbList,
  buildMetadata,
} from '@/shared/seo'

export const revalidate = 300

function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const decodedSlug = decodeArticleSlug(params.slug)
  const article = await getArticleBySlug(decodedSlug)
  if (!article || article.status !== ArticleStatus.published) return { title: 'Not Found' }
  const description = article.excerpt
    ? article.excerpt.slice(0, 160)
    : stripHtml(article.content).slice(0, 160)

  // Canonical uses the persisted slug (not the request param) so
  // upper/lower-case or differently encoded variants all converge to the
  // same URL.
  return buildMetadata({
    title: article.title,
    description,
    path: `/articles/${encodeArticleSlug(article.slug)}`,
    image: article.coverImageUrl,
    type: 'article',
    publishedTime: article.publishedAt ?? article.createdAt,
    modifiedTime: article.updatedAt,
  })
}

export default async function ArticleDetailPage({
  params,
}: {
  params: { slug: string }
}) {
  const session = await getServerSession(authOptions)
  const isAdmin = isAdminSession(session)
  const decodedSlug = decodeArticleSlug(params.slug)
  const article = await getArticleBySlug(decodedSlug)

  if (!article || article.status !== ArticleStatus.published) {
    notFound()
  }

  await increaseArticleView(decodedSlug)

  const canonicalPath = `/articles/${encodeArticleSlug(article.slug)}`
  const safeHtml = printContent(article.content)

  const description = article.excerpt
    ? article.excerpt.slice(0, 160)
    : stripHtml(article.content).slice(0, 200)

  const articleJsonLd = buildArticleJsonLd({
    url: canonicalPath,
    title: article.title,
    description,
    image: article.coverImageUrl,
    publishedAt: article.publishedAt ?? article.createdAt,
    updatedAt: article.updatedAt,
    author: article.author?.name ? { name: article.author.name } : null,
    keywords: article.tags as string[],
    articleSection: article.column?.name ?? null,
  })

  const breadcrumbItems = [
    { name: '首页', path: '/' },
    { name: 'Blog', path: '/articles' },
    { name: article.title, path: canonicalPath },
  ]
  const breadcrumbJsonLd = buildBreadcrumbList(breadcrumbItems)

  return <Folio current="Blog">
    <JsonLd value={articleJsonLd} /><JsonLd value={breadcrumbJsonLd} />
    <div className={s.reader}>
      <header className={s.readHead}>
        <Link href="/articles#archive" className={s.back}>← 文章目录</Link>
        <div className={s.meta}>
          {article.column && <><Link href={'/articles?column='+encodeURIComponent(article.column.id)+'#archive'}>{article.column.name}</Link><span className={s.dot}>·</span></>}
          <PrintDate date={article.publishedAt || article.createdAt} />
          {article.author?.name && article.author.name !== '管理员' && <><span className={s.dot}>·</span>{article.author.name}</>}
        </div>
        <h1>{article.title}</h1>
        {article.excerpt?.trim() && <p className={s.deck}>{article.excerpt}</p>}
        <AiAttribution provider={article.aiProvider} model={article.aiModel} modelVersion={article.aiModelVersion} generatedAt={article.aiGeneratedAt} className="mt-3" />
      </header>
      {article.coverImageUrl && <Image className={s.readerImage} src={article.coverImageUrl} alt={article.title} width={1000} height={640} />}
      <article className={s.prose} dangerouslySetInnerHTML={{__html:safeHtml}} />
      <div className={s.notes}>
        <details><summary>创作记录</summary>
          <ArticleProvenance currentVersion={article.currentVersion} approvedVersion={article.approvedVersion}
            reviewerName={article.reviewer?.name} sources={article.sources} contributions={article.contributions} versions={article.versions} />
        </details>
        <details><summary>回应 {article._count.comments ? '· '+article._count.comments : ''}</summary>
          <ArticleEngagement articleId={article.id} initialCommentCount={article._count.comments} />
        </details>
        {isAdmin && <Link href="/articles/manage" className={s.read}>编辑文章 ↗</Link>}
      </div>
      <Link className={s.read} href="/articles#archive">← 全部文章</Link>
    </div>
  </Folio>
}
