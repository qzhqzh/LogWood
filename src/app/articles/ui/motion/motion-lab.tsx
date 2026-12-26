'use client'

import { useEffect, useRef, useState } from 'react'
import { motion } from '../motion'
import { Recipe } from '../recipe'
import { noteLink, notesUrl, typeUrl } from '../routes'
import { createScope, examples, supportTap } from './patterns'
import s from '../study.module.css'
import m from './motion.module.css'

const assets = { full: '/ui-notes/forest.jpg', low: '/ui-notes/forest-low.jpg' }
type Scene = typeof motion[number]

function Comparison({ scene }: { scene: Scene }) {
  const stage = useRef<HTMLDivElement>(null)
  const paired = useRef<HTMLButtonElement>(null)
  const retry = useRef<HTMLButtonElement>(null)
  const actions = useRef<(() => void)[]>([])
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    const example = examples[scene.id as keyof typeof examples]
    const slots = stage.current!.querySelectorAll<HTMLElement>('.stage')
    slots.forEach((slot, index) => {
      const play = example(createScope(slot, index === 1, assets, signal))
      if (play) actions.current.push(play)
    })
    if (paired.current) supportTap(paired.current, signal)
    supportTap(retry.current, signal)
    return () => {
      controller.abort()
      slots.forEach(slot => slot.replaceChildren())
      actions.current = []
    }
  }, [scene.id, attempt])

  return (
    <section aria-label="交互对照">
      <div className={m.controls}>
        <h2>交互对照</h2>
        <div>
          {scene.paired && <button id="paired" ref={paired} onClick={() => actions.current.forEach(play => play())}>{scene.paired}</button>}
          <button id="retry" ref={retry} onClick={() => setAttempt(n => n + 1)}>重试本项</button>
        </div>
        <span className="sr-only" role="status">{attempt > 0 && '已重置两侧实验 ' + attempt + ' 次'}</span>
      </div>
      <div ref={stage} className={m.examples}>
        {['原版', '优化'].map((name, index) => (
          <article className="specimen" key={name} data-scene={scene.id} data-variant={index ? 'b' : 'a'} aria-label={name + ' · ' + scene.title}>
            <h3><span aria-hidden>{index ? 'B' : 'A'}</span>{name}</h3>
            <div className="stage" />
            <p className={m.caption}>{index ? scene.after : scene.before}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

export function MotionLab() {
  const [index, setIndex] = useState(0)
  const scene = motion[index]
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    function readHash(event?: HashChangeEvent) {
      if (location.hash === '#main-content') return
      const next = Math.max(0, motion.findIndex(item => item.id === location.hash.slice(1)))
      setIndex(next)
      document.title = motion[next].id + ' ' + motion[next].title + ' · 动效实验室 — LogWood'
      if (event) {
        title.current?.focus({ preventScroll: true })
        window.scrollTo({ top: 0, behavior: 'instant' })
      }
    }
    readHash()
    window.addEventListener('hashchange', readHash)
    return () => window.removeEventListener('hashchange', readHash)
  }, [])

  return (
    <>
      <nav className={s.breadcrumb} aria-label="实验导航">
        <a href={noteLink(scene.id)}>← 返回笔记 · {scene.id}</a>
        <div><a href={notesUrl}>全部笔记</a><a href={typeUrl + '#t01'}>排版实验 →</a></div>
      </nav>
      <div className={s.layout}>
        <nav className={s.rail} aria-label="实验直达">
          <strong>动效实验室</strong>
          {motion.map(item => <a href={'#' + item.id} key={item.id} aria-current={item === scene ? 'page' : undefined}>
            <span>{item.id}</span>{item.title}
          </a>)}
        </nav>
        <div className={m.lab}>
          <label className={s.pocket}>实验目录
            <select id="jump-to" value={scene.id} onChange={e => { location.hash = e.target.value }}>
              {motion.map(item => <option value={item.id} key={item.id}>{item.id}　{item.title}</option>)}
            </select>
          </label>
          <header className={s.heading}>
            <small>{scene.id} / 17　·　{scene.family}</small>
            <h1 ref={title} tabIndex={-1} id="scene-title">{scene.title}</h1>
            <p>{scene.prompt}</p>
          </header>
          <Comparison key={'pair-' + scene.id} scene={scene} />
          <div className={m.guidance}>
            <div><h2>适合用在</h2><p>{scene.use}</p></div>
            <div><h2>何时省掉</h2><p>{scene.skip}</p></div>
          </div>
          <Recipe key={'recipe-' + scene.id} guide={scene.guide} snippets={scene.snippets} />
          <nav className={s.pager} aria-label="相邻实验">
            {index > 0 && <a id="previous" href={'#' + motion[index - 1].id}>← {motion[index - 1].title}</a>}
            <a href={noteLink(scene.id)}>返回本节</a>
            {index + 1 < motion.length
              ? <a id="next" href={'#' + motion[index + 1].id}>{motion[index + 1].title} →</a>
              : <a href={typeUrl + '#t01'}>排版实验 →</a>}
          </nav>
        </div>
      </div>
    </>
  )
}
