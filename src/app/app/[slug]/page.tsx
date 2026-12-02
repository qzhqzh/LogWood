import type { Metadata } from 'next'
import Image from 'next/image'
import { decodeArticleSlug } from '@/modules/article/slug'
import { notFound } from 'next/navigation'
import { getAppBySlug } from '@/modules/app'
import Link from 'next/link'
import { Folio } from '@/components/folio/shell'
import s from '@/components/folio/folio.module.css'
import { JsonLd } from '@/components/json-ld'
import { ReviewPanel } from '@/components/review-panel'
import { LifecycleOriginHistory } from '@/components/lifecycle-origin-history'
import { printContent } from '@/modules/article/print-content'
import {
  buildBreadcrumbList,
  buildMetadata,
  buildSoftwareApplicationJsonLd,
} from '@/shared/seo'

export const revalidate = 300

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const app = await getAppBySlug(decodeArticleSlug(params.slug))
  if (!app || app.status !== 'published') return { title: 'Not Found' }
  return buildMetadata({
    title: app.title,
    description: app.summary,
    path: `/app/${app.slug}`,
    image: app.previewImageUrl ?? null,
  })
}

interface AppDetailPageProps {
  params: Promise<{ slug: string }>
}

export default async function AppDetailPage({ params }: AppDetailPageProps) {
  const { slug } = await params
  const app = await getAppBySlug(decodeArticleSlug(slug))

  if (!app || app.status !== 'published') {
    notFound()
  }

  const path = `/app/${app.slug}`
  const jsonLd = buildSoftwareApplicationJsonLd({
    name: app.title,
    description: app.summary,
    url: path,
    applicationCategory: 'WebApplication',
    downloadUrl: app.appUrl,
  })

  const breadcrumbItems = [
    { name: '首页', path: '/' },
    { name: 'Works', path: '/works' },
    { name: app.title, path },
  ]
  const breadcrumbJsonLd = buildBreadcrumbList(breadcrumbItems)
  const safeDescription = printContent(app.description)

  return (
    <Folio current="Works">
      <JsonLd value={jsonLd} /><JsonLd value={breadcrumbJsonLd}/>
      <div className={s.reader}>
        <header className={s.readHead}>
          <Link href="/works#projects" className={s.back}>← Personal projects</Link>
          <p className={s.meta}>{app.name}</p><h1>{app.title}</h1>
          <p className={s.deck}>{app.summary}</p>
          <a href={app.appUrl} target="_blank" rel="noopener noreferrer" className={s.read}>打开项目 ↗</a>
        </header>
        {app.previewImageUrl && <Image src={app.previewImageUrl} alt={app.name} className={s.readerImage} width={1100} height={680} />}
        <article className={s.prose} dangerouslySetInnerHTML={{__html:safeDescription}}/>
        <div className={s.notes}>
        {app.visualAssets.length > 0 ? (
          <details className="mt-8 border-y border-divider py-5">
            <summary className="min-h-11 cursor-pointer list-none text-sm font-semibold text-[var(--color-text-strong)] focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400">
              Inspector / 视觉资产来源与权利
            </summary>
            <div className="mt-4 grid gap-5 md:grid-cols-2">
              {app.visualAssets.map((asset: {
                id: string
                sourceCollection: string
                sourcePath: string
                originalSha256: string
                derivedSha256: string
                width: number
                height: number
                mimeType: string
                rightsStatus: string
                rightsNote: string | null
              }) => (
                <dl key={asset.id} className="space-y-2 text-xs leading-5 text-soft">
                  <div><dt className="inline text-muted">来源：</dt><dd className="inline">{asset.sourceCollection} / {asset.sourcePath}</dd></div>
                  <div><dt className="inline text-muted">原始 SHA-256：</dt><dd className="inline break-all">{asset.originalSha256}</dd></div>
                  <div><dt className="inline text-muted">派生 SHA-256：</dt><dd className="inline break-all">{asset.derivedSha256}</dd></div>
                  <div><dt className="inline text-muted">格式：</dt><dd className="inline">{asset.width} × {asset.height} · {asset.mimeType}</dd></div>
                  <div><dt className="inline text-muted">权利：</dt><dd className="inline">{asset.rightsStatus}{asset.rightsNote ? ` · ${asset.rightsNote}` : ''}</dd></div>
                </dl>
              ))}
            </div>
          </details>
        ) : null}

        <details><summary>项目记录与讨论</summary><LifecycleOriginHistory subjectType="app" subjectId={app.id} />
        <ReviewPanel subjectType="app" subjectId={app.id} title="自由记录、提问或吐槽" /></details>
        </div>
        <Link href="/works#projects" className={s.read}>← 个人项目</Link>
      </div>
    </Folio>
  )
}
