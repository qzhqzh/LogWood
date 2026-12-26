import Image from 'next/image'
import Link from 'next/link'
import { notesUrl } from './routes'
import s from './entry.module.css'

export function LearningEntry() {
  return (
    <aside className={s.entry} id="ui-notes" aria-label="学习笔记">
      <Link href={notesUrl} className={s.cover}>
        <Image src="/ui-notes/forest.jpg" alt="" width={156} height={88} unoptimized />
        <div>
          <h2>界面细节笔记 <span aria-hidden>↗</span></h2>
          <p>试一试，再把合适的做法用到自己的项目里。</p>
        </div>
      </Link>
      <nav aria-label="笔记目录">
        <Link href={notesUrl + '#motion'}>交互 <span>17</span></Link>
        <Link href={notesUrl + '#type'}>排版 <span>08</span></Link>
      </nav>
    </aside>
  )
}
