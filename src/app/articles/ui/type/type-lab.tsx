'use client'

import { useEffect, useRef, useState } from 'react'
import { Recipe } from '../recipe'
import { noteLink, notesUrl } from '../routes'
import { typography } from '../typography'
import s from '../study.module.css'
import t from './type.module.css'

const example = '客户资料已更新。合同编号 Q1Il-008，附件 128 GB。请在本周五前核对客户名称与联系人，确认归档版本和最终签署的文件一致。'
const fonts = [['sans-serif', '无衬线'], ['serif', '衬线'], ['monospace', '等宽']]
const sourceUrl = 'https://cuvii.dev/notes/zh/typography/'

type RangeProps = {
  label: string; min: number; max: number; step?: number; value: number; unit?: string
  onChange: (n: number) => void
}

function Range({ label, min, max, step = 1, value, unit = '', onChange }: RangeProps) {
  return <label>{label}
    <input type="range" min={min} max={max} step={step} value={value}
      aria-label={label} onChange={e => onChange(e.currentTarget.valueAsNumber)} />
    <output>{value}{unit}</output>
  </label>
}

function Toggle({ children, on, change }: { children: string; on: boolean; change: (v: boolean) => void }) {
  return <button type="button" aria-pressed={on} onClick={() => change(!on)}>{on ? '还原对照' : children}</button>
}

function Reading({ copy }: { copy: string }) {
  const [width, setWidth] = useState(34)
  const [leading, setLeading] = useState(1.7)
  return <>
    <div className={t.controls}>
      <Range label="行宽上限" min={10} max={48} unit="em" value={width} onChange={setWidth} />
      <Range label="行高" min={1.1} max={2.3} step={.05} value={leading} onChange={setLeading} />
    </div>
    <div className={t.sample}><p style={{ maxWidth: width + 'em', lineHeight: leading, margin: 'auto' }}>{copy}</p></div>
  </>
}

function Identifier({ copy }: { copy: string }) {
  const [font, setFont] = useState('sans-serif')
  const [size, setSize] = useState(14)
  return <>
    <div className={t.controls}>
      <label>字族<select value={font} onChange={e => setFont(e.target.value)}>
        {fonts.map(([name, label]) => <option key={name} value={name}>{label}</option>)}
      </select></label>
      <Range label="字号" min={12} max={22} value={size} unit="px" onChange={setSize} />
    </div>
    <div className={t.sample} style={{ fontFamily: font, fontSize: size }}>ID　IO0-1Il-2026<p>{copy}</p></div>
  </>
}

function Ink({ copy }: { copy: string }) {
  const [size, setSize] = useState(16)
  const [heights, setHeights] = useState<string[]>([])
  useEffect(() => {
    const ctx = document.createElement('canvas').getContext('2d')
    if (!ctx) return
    setHeights(fonts.map(([name]) => {
      ctx.font = size + 'px ' + name
      const m = ctx.measureText('x')
      const height = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent
      return Number.isFinite(height) ? Math.round(height * 10) / 10 + ' px' : '无法测量'
    }))
  }, [size])
  return <>
    <div className={t.controls}><Range label="共同字号" min={14} max={32} value={size} unit="px" onChange={setSize} /></div>
    <div className={t.sample}>
      {fonts.map(([font, label], index) => <div key={font} className={t.pair}>
        <small>{label}<br />x 字高 {heights[index] || '—'}</small>
        <p style={{ fontFamily: font, fontSize: size }}>{copy}</p>
      </div>)}
    </div>
  </>
}

function Units() {
  const [width, setWidth] = useState(11.5)
  const [on, setOn] = useState(false)
  const sample = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    // Choose a width where the unit actually wraps on this device.
    const line = sample.current!
    const unit = line.querySelector('span')!
    const sizes = []
    for (let n = 8; n <= 14; n += .25) {
      line.style.maxWidth = n + 'em'
      if (unit.getClientRects().length > 1) sizes.push(n)
    }
    const initial = sizes[Math.floor(sizes.length / 2)] ?? 11.5
    line.style.maxWidth = initial + 'em'
    setWidth(initial)
  }, [])
  return <>
    <div className={t.controls}>
      <Range label="行宽" min={7} max={21} step={.25} unit="em" value={width} onChange={setWidth} />
      <Toggle on={on} change={setOn}>保护数值和单位</Toggle>
    </div>
    <div className={t.sample}>
      <p ref={sample} className={t.units} data-tuned={on} style={{ maxWidth: width + 'em' }}>
        本周已归档文件 <span>128 GB</span>，备份还需 <span>24 GB</span>。
      </p>
    </div>
  </>
}

function FontSwap() {
  const [on, setOn] = useState(false)
  const [delta, setDelta] = useState(0)
  const sample = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const box = sample.current!
    const heading = box.querySelector('strong')!
    const link = box.querySelector('a')!
    function measure() {
      const y = () => link.getBoundingClientRect().top - box.getBoundingClientRect().top
      const top = y()
      heading.style.fontFamily = 'Georgia, serif'
      setDelta(Math.round(top - y()))
      heading.style.removeProperty('font-family')
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [on])
  return <>
    <div className={t.controls}><Toggle on={on} change={setOn}>模拟替换字体</Toggle></div>
    <div ref={sample} className={t.sample}>
      <strong className={t.swap} data-tuned={on} lang="en">Winter field notes and local trails</strong>
      <p>林间步道记录</p>
      <a href="#main-content">回到开头 ↑</a>
    </div>
    <p role="status">链接相对初始位置的垂直偏移　{delta} px</p>
  </>
}

function Trial({ id, copy }: { id: string; copy: string }) {
  const [on, setOn] = useState(false)
  const [width, setWidth] = useState(13)
  switch (id) {
    case 't01': return <>
      <div className={t.controls}><Toggle on={on} change={setOn}>调整标题间距</Toggle></div>
      <div className={t.sample}>客户负责人已确认新版本。<strong className={t.group} data-tuned={on}>交付记录</strong>上周四发送首版，今天补齐了附件。</div>
    </>
    case 't02': return <Reading copy={copy} />
    case 't03': return <>
      <div className={t.controls}>
        <Range label="行宽" min={7} max={17} step={.5} unit="em" value={width} onChange={setWidth} />
        <Toggle on={on} change={setOn}>均衡标题换行</Toggle>
      </div>
      <div className={t.sample}><p className={t.wrap} data-tuned={on} style={{ maxWidth: width + 'em' }}>春季项目复盘与客户档案整理计划</p></div>
    </>
    case 't04': return <Identifier copy={copy} />
    case 't05': return <Ink copy={copy} />
    case 't06': return <Units />
    case 't07': return <>
      <div className={t.controls}><Toggle on={on} change={setOn}>应用三层字号</Toggle></div>
      <div className={t.sample}><div className={t.scale} data-tuned={on}>
        <strong>¥ 28,630.00</strong><span>本月已确认回款</span><small>截至 12 月 26 日 · 示例数据</small>
      </div></div>
    </>
    case 't08': return <FontSwap />
    default: return null
  }
}

export function TypeLab() {
  const [copy, setCopy] = useState(example)
  const [active, setActive] = useState('t01')
  useEffect(() => {
    const sections = typography.map(row => document.getElementById(row.id)!)
    function mark() {
      const current = sections.filter(el => el.getBoundingClientRect().top < innerHeight * .38).at(-1)
      setActive(current?.id ?? 't01')
    }
    const section = sections.find(el => '#' + el.id === location.hash)
    if (section) section.scrollIntoView({ behavior: 'instant' })
    mark()
    window.addEventListener('scroll', mark, { passive: true })
    return () => window.removeEventListener('scroll', mark)
  }, [])
  return <>
    <nav className={s.breadcrumb} aria-label="实验导航">
      <a href={noteLink(active)}>← 返回笔记 · {active.slice(-2)}</a>
      <a href={notesUrl}>全部笔记</a>
    </nav>
    <div className={s.layout}>
      <nav className={s.rail} aria-label="排版直达">
        <strong>排版实验</strong>
        {typography.map(item => <a key={item.id} href={'#' + item.id} aria-current={active === item.id ? 'location' : undefined}>
          <span>{item.id.slice(-2)}</span>{item.title}
        </a>)}
      </nav>
      <article className={t.page}>
        <label className={s.pocket}>排版目录
          <select value={active} onChange={e => { location.hash = e.target.value }}>
            {typography.map(item => <option key={item.id} value={item.id}>{item.id.slice(-2)}　{item.title}</option>)}
          </select>
        </label>
        <header className={s.heading}>
          <small>字体排版 · 08 项实验</small>
          <h1>同样是 16px，为什么看起来不一样？</h1>
          <p>从行间留白到字形和换行，把自己的文案放回真实宽度里读一遍。</p>
        </header>
        <div id="wording" className={t.wording}>
          <label>试试自己的文案 · 供 02、04、05 共用
            <textarea value={copy} maxLength={450} onChange={e => setCopy(e.target.value)} />
          </label>
          <button type="button" onClick={() => setCopy(example)}>还原示例文字</button>
        </div>
        {typography.map(item =>
          <section key={item.id} id={item.id} className={t.trial} aria-labelledby={'title-' + item.id}>
            <h2 id={'title-' + item.id}><span>{item.id.slice(-2)}</span>{item.heading}</h2>
            <p>{item.prompt}</p>
            {['t02', 't04', 't05'].includes(item.id) && <a href="#wording">修改试填文案 ↑</a>}
            <Trial id={item.id} copy={copy || example} />
            <p className={t.tip}><b>项目试用　</b>{item.tip}</p>
            <Recipe guide={item.guide} snippets={item.snippets} />
            <nav className={s.pager}>
              <a href={noteLink(item.id)}>← 返回本节</a>
              <a href={sourceUrl + '#' + item.source} target="_blank" rel="noopener noreferrer">原文 · {item.source} ↗</a>
            </nav>
          </section>
        )}
      </article>
    </div>
  </>
}
