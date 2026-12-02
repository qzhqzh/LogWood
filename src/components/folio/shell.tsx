import Link from 'next/link'
import type { ReactNode } from 'react'
import styles from './folio.module.css'

export function Folio({ current, children }: { current: 'Works' | 'Blog' | 'About'; children: ReactNode }) {
  return (
    <div className={styles.paper}>
      <a className={styles.skip} href="#main-content">跳到正文</a>
      <header className={styles.mast}>
        <Link className={styles.wordmark} href="/" aria-label="LogWood 首页">LogWood</Link>
        <nav className={styles.nav} aria-label="主导航">
          {([['Works','/works'], ['Blog','/articles']] as const).map(([name, href]) =>
            <Link key={name} href={href} aria-current={current === name ? 'page' : current === 'About' && name === 'Blog' ? 'location' : undefined}>{name}</Link>
          )}
        </nav>
      </header>
      <main id="main-content" className={styles.main}>{children}</main>
      <footer className={styles.colophon}>
        <Link className={styles.footerMark} href="/">LogWood</Link>
        <Link href="/about">关于秦 <span aria-hidden="true">↗</span></Link>
      </footer>
    </div>
  )
}

export function IssueHeading({ title, children }: { title: string; children?: ReactNode }) {
  return <div className={styles.issue}><h1>{title}</h1>{children}</div>
}

export function PrintDate({ date }: { date: Date }) {
  const iso = date.toISOString().slice(0,10)
  return <time dateTime={iso}>{iso.replace(/-/g,'.')}</time>
}
