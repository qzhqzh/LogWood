import Link from 'next/link'
import { AUTHOR_PROFILE as author } from '@/content/author-profile'
import { Folio } from '@/components/folio/shell'
import s from '@/components/folio/folio.module.css'

export const metadata = {
  title: { absolute: '关于秦 — LogWood' },
  description: author.opening.join(''),
  alternates: { canonical: '/about' },
}

export default function AboutPage() {
  return <Folio current="About">
    <header className={s.portrait}>
      <h1>{author.name}</h1>
      <div><p className={s.meta}>About the author</p><p className={s.motto}>{author.motto}</p>
        <p className={s.bio}>{author.opening.join('')}<br/>{author.reflection.join('')}</p></div>
    </header>
    <div className={s.authorSections}>
      <section><h2>近况</h2><div>{author.now.map(line=><p key={line}>{line}</p>)}<Link className={s.read} href="/works#projects">看个人项目 ↗</Link></div></section>
      <section><h2>取舍</h2><div>{author.values.map(line=><p key={line}>{line}</p>)}</div></section>
      <section><h2>偏爱</h2><div>{author.likes.map(line=><p key={line}>{line}</p>)}<Link className={s.read} href="/articles">读我的文章 ↗</Link></div></section>
      <section id="contact"><h2>通联</h2><div><a className={s.read} href="https://github.com/qzhqzh">GitHub / qzhqzh ↗</a></div></section>
    </div>
  </Folio>
}
