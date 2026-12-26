'use client'

import { useEffect, useState } from 'react'
import { noteLink, trialLink } from '../routes'
import s from '../study.module.css'

type Group = { title: string; items: { id: string; title: string }[] }
const bookmark = 'logwood:ui:reading'

export function TryLink({ id, title }: { id: string; title: string }) {
  return (
    <a className={s.try} id={'try-' + id} href={trialLink(id)}
      onClick={e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        // Keep only the section and the link's distance from the viewport edge in this tab.
        const offset = e.currentTarget.getBoundingClientRect().top
        history.replaceState(history.state, '', noteLink(id))
        try { sessionStorage.setItem(bookmark, JSON.stringify({ id, offset, width: innerWidth })) } catch {}
      }}
    >体验本例 · {title} <span aria-hidden>→</span></a>
  )
}

export function JumpList({ groups }: { groups: Group[] }) {
  const [current, setCurrent] = useState('')
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('[id^="item-"]'))
    function mark() {
      const visible = sections.filter(el => el.getBoundingClientRect().top <= innerHeight * .33)
      setCurrent(visible.at(-1)?.id ?? '')
    }
    function restore() {
      const selected = location.hash.slice(1)
      const link = selected.startsWith('item-') && document.getElementById('try-' + selected.slice(5))
      if (!link) return
      let offset: number | undefined
      try {
        const saved = JSON.parse(sessionStorage.getItem(bookmark) || 'null')
        sessionStorage.removeItem(bookmark)
        if (saved?.id === selected.slice(5) && saved.width === innerWidth) offset = saved.offset
      } catch {}
      if (offset === undefined || offset < 0 || offset > innerHeight - link.offsetHeight) return
      const y = offset
      document.fonts.ready.then(() => {
        if (!link.isConnected || location.hash !== '#' + selected) return
        window.scrollBy({ top: link.getBoundingClientRect().top - y, behavior: 'instant' })
        link.focus({ preventScroll: true })
      })
    }
    restore()
    mark()
    window.addEventListener('pageshow', restore)
    window.addEventListener('scroll', mark, { passive: true })
    return () => {
      window.removeEventListener('pageshow', restore)
      window.removeEventListener('scroll', mark)
    }
  }, [])
  return <>
    <nav className={s.rail} aria-label="笔记小节">
      {groups.map(group => <div key={group.title}>
        <strong>{group.title}</strong>
        {group.items.map(item => <a key={item.id} href={'#item-' + item.id} aria-current={current === 'item-' + item.id ? 'location' : undefined}>
          <span>{item.id.slice(-2)}</span>{item.title}
        </a>)}
      </div>)}
    </nav>
    <label className={s.pocket}>笔记目录
      <select value={current} onChange={e => { location.hash = e.target.value }}>
        <option value="" disabled>选择小节</option>
        {groups.map(group => <optgroup key={group.title} label={group.title}>
          {group.items.map(item => <option key={item.id} value={'item-' + item.id}>
            {group.title.slice(0, 2)} {item.id.slice(-2)}　{item.title}
          </option>)}
        </optgroup>)}
      </select>
    </label>
  </>
}
