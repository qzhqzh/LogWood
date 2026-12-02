import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { Folio, IssueHeading } from '@/components/folio/shell'
import s from '@/components/folio/folio.module.css'
import { AUTHOR_PROFILE } from '@/content/author-profile'
import { listPublishedApps } from '@/modules/app'

export const metadata: Metadata = {
  title: { absolute: 'Works — LogWood' },
  description: 'LogWood 的网页设计研究与秦的个人项目。',
  alternates: { canonical: '/works' },
}
export const dynamic = 'force-dynamic'

const studies = [
  {slug:'tidepool', name:'Tidepool', type:'Drawing studio', copy:'An octopus, a scallop and a sea urchin leave three very different marks on the same sheet of paper.', alt:'Softly colored sea creatures gather around the drawing board.'},
  {slug:'reverie', name:'Rêverie', type:'Scroll study', copy:'Fragments of a night garden gather around the camera as you scroll.', alt:'A glass form glows between dark banks of suspended particles.'},
  {slug:'vesper', name:'Vesper', type:'Environment study', copy:'Follow the last light through a ruined observatory. Three sunstones bring its ring back to life.', alt:'Amber sunlight falls across the stone ruins of the observatory.'},
] as const

// Only these projects have been identified by the author as personal work.
const personal = ['echome', 'auraxis', '妖塔']

export default async function WorksPage() {
  const apps = await listPublishedApps()
  const projects = personal.flatMap(slug => apps.filter(app => app.slug === slug))
  return <Folio current="Works">
    <div lang="en">
      <IssueHeading title="Works">
        <nav className={s.parts} aria-label="On this page"><a href="#selected">Selected works</a><a href="#projects">Personal projects</a></nav>
      </IssueHeading>
      <section id="selected" className={s.worksSection} aria-labelledby="selected-title">
        <h2 id="selected-title" className={s.sectionTitle}>Selected works</h2>
        <div className={s.studies}>{studies.map((work,i) =>
          <a className={s.study} href={'/visit/'+work.slug} key={work.slug}>
            <div className={s.studyImage}><Image src={'/folio/'+work.slug+'.webp'} alt={work.alt} width={960} height={615} priority={i===0} unoptimized /></div>
            <div className={s.studyCaption}>
              <p className={s.meta}>{work.type}</p>
              <h3>{work.name} <span aria-hidden="true">↗</span></h3>
              <p className={s.studyCopy}>{work.copy}</p>
            </div>
          </a>
        )}</div>
      </section>
      <section id="projects" className={s.projects} aria-labelledby="personal-title">
        <h2 id="personal-title" className={s.sectionTitle}>Personal projects</h2>
        {projects.map(app=><Link href={'/app/'+encodeURIComponent(app.slug)} className={s.projectRow} key={app.id}>
          <h3 lang="zh-CN">{app.name}</h3><p lang="zh-CN">{app.summary}</p><span aria-hidden="true">↗</span>
        </Link>)}
        <details className={s.otherProjects} lang="zh-CN"><summary>其他个人实践</summary>
          <dl>{AUTHOR_PROFILE.projects.map(item=><div key={item.title}><dt>{item.title}</dt><dd>{item.description}</dd></div>)}</dl>
        </details>
      </section>
    </div>
  </Folio>
}
