'use client'

import Image from 'next/image'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { TouchEvent } from 'react'
import styles from './room.module.css'
import { observeScroll, scrollPosition } from './scrollMotion'

interface Work {
  slug: string
  title: string
  medium: string
  imageUrl: string
}

const limit = (value: number) => Math.max(0, Math.min(1, value))

export default function GalleryRoom({ works }: { works: Work[] }) {
  const firstIndex = useMemo(() => Math.max(0, works.findIndex(w => w.slug === 'oil-impasto')), [works])
  const [heroIndex, setHeroIndex] = useState(firstIndex)
  const [viewIndex, setViewIndex] = useState(heroIndex)
  const [panel, setPanel] = useState<'index' | 'view' | null>(null)
  const room = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const wall = useRef<HTMLDivElement>(null)
  const caption = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const artwork = useRef<HTMLButtonElement>(null)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const lastSwipe = useRef(-Infinity)
  const isWall = useRef(false)
  const active = panel === 'view' ? viewIndex : heroIndex
  const work = works[active]
  // Alternate visual families along each row so neighbouring works can be compared.
  const tiles = useMemo(() => {
    const stride = Math.max(1, Math.round(Math.sqrt(works.length)))
    const order = works.map((_, i) => i).sort((a, b) => a % stride - b % stride || a - b)
    const pivot = Math.min(7, order.length - 1)
    const slot = order.indexOf(heroIndex)
    ;[order[slot], order[pivot]] = [order[pivot], order[slot]]
    return order
  }, [works, heroIndex])

  const move = useCallback((delta: number) => {
    const step = (i: number) => (i + delta + works.length) % works.length
    if (panel === 'view') setViewIndex(step)
    else setHeroIndex(step)
  }, [works.length, panel])

  useEffect(() => {
    const section = room.current
    function showFirstWork() { setHeroIndex(firstIndex) }
    section?.addEventListener('logwood:enter-collection', showFirstWork)
    return () => section?.removeEventListener('logwood:enter-collection', showFirstWork)
  }, [firstIndex])

  useLayoutEffect(() => {
    const section = room.current, frame = stage.current, plane = wall.current
    const origin = artwork.current, label = caption.current
    if (!section || !frame || !plane || !origin || !label) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    let width = 0, height = 0, top = 0, anchorX = 0, anchorY = 0, nearY = 0
    let startScale = 1, zoomDistance = 1, maxPan = 0, raf = 0
    let lastDistance = -1
    section.dataset.camera = 'ready'

    function draw() {
      raf = 0
      const distance = Math.max(0, scrollPosition() - top)
      if (distance === lastDistance) return
      lastDistance = distance
      const t = limit(distance / zoomDistance)
      const ease = reduce.matches ? Number(t >= .5) : t * t * (3 - 2 * t)
      const scale = Math.exp(Math.log(startScale) * (1 - ease))
      const pan = Math.min(maxPan, Math.max(0, distance - zoomDistance))
      const x = (width / 2 - anchorX) * (1 - ease) + anchorX * (1 - scale)
      const y = (nearY - anchorY) * (1 - ease) + anchorY * (1 - scale) - pan
      plane!.style.transform = `translate3d(${x}px,${y}px,0) scale(${scale})`
      section!.style.setProperty('--surround', String(limit((ease - .035) / .36)))
      label!.style.opacity = String(1 - limit(ease / .19))
      label!.inert = ease >= .18
      isWall.current = ease >= .9
      const phase = isWall.current ? 'wall' : ease > .01 ? 'zoom' : 'near'
      if (section!.dataset.phase !== phase) section!.dataset.phase = phase
      for (const tile of Array.from(plane!.children) as HTMLButtonElement[]) {
        const y1 = y + tile.offsetTop * scale
        const y2 = y1 + tile.offsetHeight * scale
        const inView = y1 >= -2 && y2 <= height + 2
        const tab = isWall.current ? inView : tile === origin
        if (tile.tabIndex !== (tab ? 0 : -1)) tile.tabIndex = tab ? 0 : -1
      }
    }

    function schedule(position: number) {
      if (!raf && Math.max(0, position - top) !== lastDistance) raf = requestAnimationFrame(draw)
    }

    function measure() {
      // offsetTop ignores the entrance film's temporary translateY on #collection.
      top = 0
      let node: HTMLElement | null = section
      while (node) { top += node.offsetTop; node = node.offsetParent as HTMLElement | null }
      width = frame!.clientWidth
      height = frame!.clientHeight
      anchorX = origin!.offsetLeft + origin!.offsetWidth / 2
      anchorY = origin!.offsetTop + origin!.offsetHeight / 2
      const heroSize = label!.offsetWidth
      nearY = (height - label!.offsetHeight - 20) / 2
      startScale = heroSize / Math.max(1, origin!.offsetWidth)
      zoomDistance = Math.round(height * (reduce.matches ? .38 : .70))
      maxPan = Math.max(0, plane!.offsetHeight - height)
      section!.style.setProperty('--travel', (zoomDistance + maxPan) + 'px')
      section!.style.setProperty('--caption-top', (nearY + heroSize / 2 + 17) + 'px')
      lastDistance = -1
      draw()
    }

    measure()
    const resize = new ResizeObserver(measure)
    resize.observe(frame)
    resize.observe(plane)
    resize.observe(label)
    const opening = document.getElementById('opening')
    if (opening) resize.observe(opening)
    const stopObserving = observeScroll(schedule)
    reduce.addEventListener('change', measure)
    return () => {
      cancelAnimationFrame(raf)
      resize.disconnect()
      reduce.removeEventListener('change', measure)
      stopObserving()
      delete section.dataset.camera
    }
  }, [tiles])

  useEffect(() => {
    function navigate(event: KeyboardEvent) {
      if (room.current?.inert || panel === 'index' || (!panel && isWall.current)) return
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
      const bounds = room.current?.getBoundingClientRect()
      if (!panel && (!bounds || bounds.top > innerHeight / 2 || bounds.bottom < innerHeight / 2)) return
      event.preventDefault()
      move(event.key === 'ArrowRight' ? 1 : -1)
    }
    window.addEventListener('keydown', navigate)
    return () => window.removeEventListener('keydown', navigate)
  }, [move, panel])

  useEffect(() => {
    if (panel && !dialog.current?.open) dialog.current?.showModal()
  }, [panel])

  function startSwipe(event: TouchEvent) {
    touch.current = event.touches.length === 1
      ? { x: event.touches[0].clientX, y: event.touches[0].clientY }
      : null
  }

  function endSwipe(event: TouchEvent) {
    const start = touch.current
    touch.current = null
    if (!start || !event.changedTouches.length || (!panel && isWall.current)) return
    const dx = event.changedTouches[0].clientX - start.x
    const dy = event.changedTouches[0].clientY - start.y
    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.3) return
    lastSwipe.current = performance.now()
    move(dx < 0 ? 1 : -1)
  }

  function view(i: number) {
    setViewIndex(i)
    setPanel('view')
  }

  function controls() {
    return <div className={styles.controls}>
      <button type="button" onClick={() => move(-1)} aria-label="Previous work">←</button>
      <button type="button" onClick={() => move(1)} aria-label="Next work">→</button>
    </div>
  }

  return (
    <section className={styles.room} id="collection" ref={room} aria-labelledby="collection-title" lang="en">
      <header className={styles.header}>
        <div className={styles.masthead}>
          <a className={styles.brand} href="/?replay=1" aria-label="LogWood, replay from the beginning" title="Replay opening">LogWood</a>
          <span className={styles.rule} aria-hidden="true"/>
          <h1 id="collection-title">Gallery</h1>
        </div>
        <nav className={styles.routes} aria-label="Site"><a href="/works">Works</a><a href="/articles">Blog</a></nav>
        <button type="button" className={styles.indexButton} onClick={() => setPanel('index')}>
          <i aria-hidden="true" className={styles.indexMark}/> Index
        </button>
      </header>
      <div className={styles.track}>
        <div ref={stage} className={styles.stage}>
          <div ref={wall} className={styles.wall} role="group" aria-label="Collection wall">
            {tiles.map((i, slot) => {
              const item = works[i], pivot = i === heroIndex
              return <button key={slot} ref={pivot ? artwork : undefined} type="button" className={styles.tile}
                tabIndex={pivot ? 0 : -1} data-pivot={pivot || undefined}
                aria-label={`View ${item.title} full screen`}
                onClick={() => { if (performance.now() - lastSwipe.current > 380) view(i) }}
                onTouchStart={startSwipe} onTouchEnd={endSwipe} onTouchCancel={() => { touch.current = null }}>
                <Image src={item.imageUrl} alt={`${item.title} study of a traveler in a moonlit observatory`}
                  width={512} height={512} unoptimized priority={pivot} data-room-artwork={pivot ? item.slug : undefined} />
                <span aria-hidden="true" className={styles.tileName}>{item.title}</span>
              </button>
            })}
          </div>
          <div className={styles.caption} ref={caption}>
            <div className={styles.details} aria-live="polite" aria-atomic="true">
              <span className={styles.number}>{String(heroIndex + 1).padStart(2,'0')} / {works.length}</span>
              <h2>{works[heroIndex].title}</h2>
              <p>{works[heroIndex].medium}</p>
            </div>
            {controls()}
          </div>
        </div>
      </div>
      <dialog className={`${styles.dialog} ${panel === 'index' ? styles.indexDialog : styles.viewDialog}`} ref={dialog}
        aria-label={panel === 'index' ? 'Collection index' : 'Full-screen artwork'}
        onClose={() => setPanel(null)}>
        {panel && <>
          <div className={styles.dialogHead}>
            <strong>{panel === 'index' ? 'Collection index' : work.title}</strong>
            <button type="button" autoFocus onClick={() => dialog.current?.close()} aria-label="Close">Close <span aria-hidden="true">×</span></button>
          </div>
          {panel === 'index' ? <>
            <div className={styles.thumbs}>
              {works.map((item, i) =>
                <button type="button" key={item.slug} aria-pressed={i === heroIndex} onClick={() => {
                  if (isWall.current) { view(i); return }
                  setHeroIndex(i)
                  dialog.current?.close()
                  requestAnimationFrame(() => artwork.current?.focus({ preventScroll: true }))
                }}>
                  <Image src={item.imageUrl} alt="" width={512} height={512} loading="lazy" unoptimized />
                  <span>{item.title}</span>
                </button>)}
            </div>
            <p className={styles.credit}>AI-generated visual studies · LogWood</p>
          </> : <div className={styles.fullWork} onTouchStart={startSwipe} onTouchEnd={endSwipe} onTouchCancel={() => { touch.current = null }}>
            <Image src={work.imageUrl} alt={`${work.title} study of a traveler in a moonlit observatory`} width={512} height={512} unoptimized />
            {controls()}
          </div>}
        </>}
      </dialog>
    </section>
  )
}
