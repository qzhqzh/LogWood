import type { Metadata } from 'next'
import Link from 'next/link'
import { motion } from '../motion'
import { typography } from '../typography'
import { notesUrl } from '../routes'
import { JumpList, TryLink } from './reading'
import s from '../study.module.css'

export const metadata: Metadata = {
  title: { absolute: '界面细节笔记 — LogWood' },
  description: '从保存反馈到数字与单位，逐项试用 17 个交互示例和 8 个排版实验，查看适用条件和可复制代码。',
  alternates: { canonical: notesUrl },
}

const chapters = [
  {
    id: 'motion', title: '交互细节', items: motion,
    reference: 'https://x.com/the_luckforest/status/2136854435271692576', author: '@the_luckforest 的 17 项演示',
  },
  {
    id: 'type', title: '字体排版', items: typography,
    reference: 'https://cuvii.dev/notes/zh/typography/', author: 'Cuvii《字体排版》',
  },
]

export default function NotesPage() {
  return (
    <>
      <nav className={s.breadcrumb} aria-label="学习导航">
        <Link href="/articles#ui-notes">← 返回 Blog</Link>
        <div><a href="#motion">交互 17</a><a href="#type">排版 08</a></div>
      </nav>
      <header className={s.intro}>
        <h1>界面细节笔记</h1>
        <p>点了保存，两秒后按钮还没变。你会再点一次吗？<br />从一个小动作开始，对照两种做法，再看怎样带回项目。</p>
      </header>
      <div className={s.layout}>
        <JumpList groups={chapters.map(({ title, items }) => ({
          title, items: items.map(({ id, title }) => ({ id, title })),
        }))} />
        <article className={s.reading}>
          {chapters.map(chapter => (
            <section id={chapter.id} key={chapter.id} className={s.chapter}>
              <h2>{chapter.title}</h2>
              <p className={s.source}>参考 <a href={chapter.reference} target="_blank" rel="noopener noreferrer">{chapter.author} ↗</a></p>
              {chapter.items.map(item => (
                <section id={'item-' + item.id} key={item.id} className={s.note}>
                  <h3><span>{item.id.slice(-2)}</span>{item.heading}</h3>
                  <p>{'source' in item && <b>原文要点　</b>}{item.note}</p>
                  {'tip' in item && <p><b>项目试用　</b>{item.tip}</p>}
                  <TryLink id={item.id} title={item.title} />
                </section>
              ))}
            </section>
          ))}
          <p className={s.credit}>小美与小哥协作整理。示例只在本页运行，复用前请用实际数据、键盘和窄屏再试一遍。</p>
          <nav className={s.pager}><Link href="/articles#ui-notes">← 返回 Blog</Link><a href="#main-content">回到顶部 ↑</a></nav>
        </article>
      </div>
    </>
  )
}
