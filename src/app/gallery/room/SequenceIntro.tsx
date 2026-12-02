'use client'

import { useEffect, useRef } from 'react'
import type { MouseEvent } from 'react'
import styles from './sequence.module.css'
import MaterialBackdrop, { exposeMaterials } from './MaterialBackdrop'
import { observeScroll, scrollDirectlyTo, scrollPosition } from './scrollMotion'

const words = ['PROMPT', 'CHAT', 'LOOP', 'HARNESS', '???']
const firstCutKey = 'logwood.woodcut.first-cut.v1'
let seenInPage = false

function hasSeenFirstCut() {
  if (seenInPage) return true
  try { return localStorage.getItem(firstCutKey) === '1' }
  catch { return false }
}

function rememberFirstCut() {
  if (seenInPage) return
  seenInPage = true
  try { localStorage.setItem(firstCutKey, '1') }
  catch { /* An unavailable store still allows one opening per page. */ }
}
// Scroll is a fraction of the physical reel. Frames are the existing artwork cues.
const stops = [
  { scroll: 0,    frame: 0 },
  { scroll: .23,  frame: 1 },
  { scroll: .38,  frame: 2 },
  { scroll: .51,  frame: 3 },
  { scroll: .72,  frame: 4 },
  { scroll: 1,    frame: 5.5 },
]
const galleryStop = stops[stops.length - 1]
const limit = (n: number) => Math.min(1, Math.max(0, n))
function ramp(a: number, b: number, n: number) {
  const t = limit((n-a)/(b-a))
  return t*t*(3-2*t)
}

function frameAtScroll(scroll: number) {
  const index = stops.findIndex(stop => stop.scroll > scroll)
  if (index < 0) return galleryStop.frame
  const start = stops[index - 1]
  const end = stops[index]
  const t = (scroll - start.scroll) / (end.scroll - start.scroll)
  // Light the first cut immediately. On later cuts, ease through the legible
  // poses on either side of the faster change without ever pinning the wheel.
  const paced = index === 1
    ? t + .48 * t * (1 - t)
    : t + .72 * t * (1 - t) * (2 * t - 1)
  return start.frame + (end.frame - start.frame) * paced
}

export default function SequenceIntro() {
  const reelRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const fieldRef = useRef<HTMLCanvasElement>(null)
  const flightRef = useRef<HTMLCanvasElement>(null)
  const paintingRef = useRef<HTMLImageElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const meterRef = useRef<HTMLSpanElement>(null)
  const batteryRef = useRef<HTMLAnchorElement>(null)
  const jumpRef = useRef<((end: boolean) => void) | null>(null)

  useEffect(() => {
    const reel = reelRef.current, stage = stageRef.current
    const canvas = fieldRef.current, corridor = flightRef.current
    const painting = paintingRef.current, heading = headingRef.current, meter = meterRef.current
    const room = document.getElementById('collection')
    if (!reel || !stage || !canvas || !corridor || !painting || !heading || !room || !meter) return
    const battery = batteryRef.current
    if (!battery) return
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    const bars = Array.from(meter.children) as HTMLElement[]
    const materials = Array.from(stage.querySelectorAll<HTMLElement>('[data-material]'))
    const wood = materials[0]?.querySelector('img')
    const replay = location.hash !== '#collection' && new URLSearchParams(location.search).get('replay') === '1'
    if (replay && window.scrollY !== 0) scrollDirectlyTo(0)
    let firstCut = !preference.matches && location.hash !== '#collection' &&
      (replay || (window.scrollY < 2 && !hasSeenFirstCut()))
    let cutElapsed = 0, lastCutTick: number | undefined
    let stopped = false, frame = 0, ready = false, lastDraw = -200, lastMotion = -1000
    let active = -1, progress = 0, top = 0, length = 1, lastRead = -1
    let drawWords: ReturnType<typeof import('./field').createField>['render'] | undefined
    let drawFlight: ReturnType<typeof import('./flight').createFlight>['render'] | undefined
    let releaseFocus = false, landed: boolean | undefined
    const enteredAt = performance.now()
    let chargingFrame = 0, arrivalTimer = 0
    let chargeFrom: number | null = null

    function showCharge(fraction: number) {
      battery!.style.setProperty('--charge', String(fraction))
      battery!.dataset.level = String(1 + Math.floor(fraction * 4))
    }
    function clearArrival() {
      window.clearTimeout(arrivalTimer)
      delete reel!.dataset.arrival
    }
    function cancelCharge() {
      if (chargeFrom === null) return
      cancelAnimationFrame(chargingFrame)
      chargingFrame = 0
      chargeFrom = null
      delete reel!.dataset.charging
      releaseFocus = false
      showCharge(0)
    }
    function charge() {
      if (chargeFrom !== null || landed) return
      clearArrival()
      releaseFocus = true
      room!.dispatchEvent(new Event('logwood:enter-collection'))
      const from = limit((scrollPosition() - top) / length)
      chargeFrom = from
      reel!.dataset.charging = 'true'
      const duration = 430 + 1070 * Math.sqrt(1 - from)
      const started = performance.now()
      function advance(now: number) {
        const t = preference.matches ? 1 : limit((now - started) / duration)
        const eased = t*t*t*(10 + t*(-15 + 6*t))
        const target = Math.round(top + length)
        const position = top + length * (from + (1-from)*eased)
        const arrived = target - position <= 2
        chargingFrame = arrived ? 0 : requestAnimationFrame(advance)
        scrollDirectlyTo(arrived ? target : position)
      }
      advance(started)
    }

    function measure() {
      top = window.scrollY + reel!.getBoundingClientRect().top
      length = Math.max(1, reel!.offsetHeight)
      update()
    }
    function update() {
      const y = scrollPosition() - top
      if (y > 1 || preference.matches) firstCut = false
      progress = frameAtScroll(limit(y / length))
      exposeMaterials(materials, progress, preference.matches)
      const index = Math.min(4,Math.round(progress))
      if (active !== index) {
        active = index
        heading!.textContent = words[index]
        heading!.setAttribute('aria-label', index === 4 ? 'Unknown' : words[index])
      }
      const end = chargeFrom === null ? y >= length - 2 : window.scrollY >= Math.round(top + length)
      if (chargeFrom !== null) {
        const distance = Math.max(1, (1 - chargeFrom) * length)
        showCharge(end ? 1 : limit((y - chargeFrom * length) / distance))
        if (end) {
          chargeFrom = null
          delete reel!.dataset.charging
          reel!.dataset.arrival = 'true'
          arrivalTimer = window.setTimeout(clearArrival, 650)
        }
      } else if (!end && landed) {
        clearArrival()
        showCharge(0)
      }
      const flight = limit((progress-4.18)/1.32)
      reel!.style.setProperty('--word-opacity',String(1-ramp(.015,.21,flight)))
      reel!.style.setProperty('--chrome-opacity',String(1-ramp(0,.27,flight)))
      reel!.style.setProperty('--room-opacity',String(1-ramp(.86,1,flight)))
      const enteringFlight = flight > 0 && stage!.dataset.flying !== 'true'
      stage!.dataset.flying = flight > 0 ? 'true' : 'false'
      reel!.style.setProperty('--flight-opacity',String(ramp(.012,.22,flight)))
      if(enteringFlight && ready) drawFlight?.(flight,(performance.now()-enteredAt)/1000,preference.matches)
      if (landed !== end) {
        landed = end
        reel!.toggleAttribute('data-landed', end)
        battery!.closest('header')!.inert = end
        stage!.inert = end
        room!.inert = !end
        stage!.hidden = end
        if(end && (releaseFocus || stage!.contains(document.activeElement) || battery === document.activeElement)){
          const focus = room!.querySelector<HTMLElement>('[data-room-artwork]')?.closest('button')
          focus?.focus({preventScroll:true})
        }
        if(end)releaseFocus = false
      }
      // The real gallery rests behind the last length of film. At the end this
      // offset is zero and the native document takes over at exactly the same spot.
      const nativeRoomOffset = window.scrollY - top - length
      if ((end || flight > 0) && nativeRoomOffset < 0) {
        room!.style.transform = 'translateY('+nativeRoomOffset+'px)'
      } else if (room!.style.transform) room!.style.removeProperty('transform')
      if (!end && flight>0) {
        const img=room!.querySelector<HTMLImageElement>('img[data-room-artwork], [data-room-artwork] img')
        if(img){
          const source=img.currentSrc || img.src
          if(source && painting!.src!==source) painting!.src=source
          const rect=img.getBoundingClientRect()
          const w=stage!.clientWidth, h=stage!.clientHeight
          const extent=Math.max(w,h)*1.10
          const dock=preference.matches ? 1 : ramp(.64,.96,flight)
          const x=(w-extent)/2 + (rect.left-(w-extent)/2)*dock
          const z=(h-extent)/2 + (rect.top-(h-extent)/2)*dock
          painting!.style.width=extent+(rect.width-extent)*dock+'px'
          painting!.style.height=extent+(rect.height-extent)*dock+'px'
          painting!.style.transform='translate3d('+x+'px,'+z+'px,0)'
        }
      }
      request()
    }
    function request(){
      if(!stopped && !document.hidden && !landed && !frame) frame=requestAnimationFrame(draw)
    }
    function draw(now: number){
      frame=0
      if(stopped||document.hidden||landed)return
      const reduced=preference.matches
      if(reduced || now-lastDraw>=30){
        const t=(now-enteredAt)/1000
        const flight=limit((progress-4.18)/1.32)
        if (ready && drawWords && flight < .22) {
          if (firstCut && (!wood || wood.complete || t >= 1)) {
            if (lastCutTick !== undefined) cutElapsed += now - lastCutTick
            lastCutTick = now
          }
          const cut = firstCut ? limit((cutElapsed - 400) / 1370) : 1
          drawWords(Math.min(4,progress), t, reduced, cut)
          if (firstCut && cut === 1) {
            firstCut = false
            rememberFirstCut()
          }
        }
        if(ready && flight > 0) drawFlight?.(flight,t,reduced)
        if(now-lastRead>130 || reduced){
          const movement=reduced?0:Math.max(0,1-(now-lastMotion)/550)
          bars.forEach((bar,i)=>{
            const steady=(.33+.64*Math.sin(i*.48+.5)**2)*(1-i/17)
            const drift=reduced?0:.04*Math.sin(t*1.37+i*.43)+.24*movement*Math.sin(t*8+i)
            bar.style.transform='scaleY('+Math.max(.14,steady+drift)+')'
          })
          lastRead=now
        }
        lastDraw=now
      }
      if(!reduced)request()
    }
    function jump(end: boolean){
      firstCut = false
      if (end) { charge(); return }
      cancelCharge()
      const next = stops.find(stop => stop.frame > progress + .06) ?? galleryStop
      releaseFocus = next === galleryStop
      scrollDirectlyTo(scrollPosition())
      window.scrollTo({top:top + length * next.scroll,behavior:preference.matches?'instant':'smooth'})
    }
    jumpRef.current=jump
    reel.dataset.ready='true'
    const resize=new ResizeObserver(measure)
    resize.observe(reel)
    const stopObserving = observeScroll(() => {
      lastMotion=performance.now()
      update()
    })
    addEventListener('resize',measure)
    function interruptKey(e: KeyboardEvent) {
      if (['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' ','Escape'].includes(e.key)) cancelCharge()
    }
    function visibility() {
      lastCutTick = undefined
      if (document.hidden) cancelCharge()
      else request()
    }
    function motionChange() {
      if (chargeFrom !== null && preference.matches) {
        cancelAnimationFrame(chargingFrame)
        chargingFrame=0
        scrollDirectlyTo(Math.round(top+length))
      }
      update()
    }
    addEventListener('wheel',cancelCharge,{passive:true})
    function touchStarted(event: TouchEvent) {
      if (!battery!.contains(event.target as Node)) cancelCharge()
    }
    addEventListener('touchstart',touchStarted,{passive:true})
    addEventListener('keydown',interruptKey)
    preference.addEventListener('change',motionChange)
    document.addEventListener('visibilitychange',visibility)
    measure()
    if(location.hash==='#collection')requestAnimationFrame(()=>{if(!stopped)scrollDirectlyTo(top+length)})
    void Promise.all([import('./field'),import('./flight')]).then(([a,b])=>{
      if(stopped)return
      drawWords=a.createField(canvas).render
      drawFlight=b.createFlight(corridor).render
      drawWords(Math.min(4,progress),(performance.now()-enteredAt)/1000,preference.matches,firstCut ? 0 : 1)
      ready=true
      reel.dataset.canvas='true'
      update()
    }).catch(()=>{ if (!stopped) reel.dataset.staticTitle='true' })
    return ()=>{
      stopped=true
      cancelAnimationFrame(frame)
      resize.disconnect()
      stopObserving()
      removeEventListener('resize',measure)
      cancelCharge()
      clearArrival()
      delete reel.dataset.landed
      battery.closest('header')!.inert=false
      removeEventListener('wheel',cancelCharge)
      removeEventListener('touchstart',touchStarted)
      removeEventListener('keydown',interruptKey)
      preference.removeEventListener('change',motionChange)
      document.removeEventListener('visibilitychange',visibility)
      jumpRef.current=null
      room.inert=false
      room.style.removeProperty('transform')
      delete reel.dataset.ready
      delete reel.dataset.canvas
    }
  }, [])

  function jump(event: MouseEvent<HTMLAnchorElement>, end: boolean){
    if(!jumpRef.current || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey)return
    event.preventDefault()
    jumpRef.current(end)
  }

  return <section ref={reelRef} id="opening" className={styles.reel} aria-label="LogWood opening sequence">
      <header className={styles.bar}>
        <a className={styles.brand} href="/?replay=1" aria-label="LogWood, replay from the beginning" title="Replay opening"><i aria-hidden="true"/>LogWood</a>
        <nav className={styles.routes} aria-label="Site"><a href="/works">Works</a><a href="/articles">Blog</a></nav>
        <a ref={batteryRef} data-level="1" className={styles.battery} href="#collection"
          aria-label="Charge and enter the gallery" title="Charge and enter the gallery" onClick={e=>jump(e,true)}>
          <span aria-hidden="true" className={styles.case}><i/><i/><i/><i/><i/></span>
        </a>
      </header>
    <div ref={stageRef} className={styles.screen}>
      <div className={styles.stock} aria-hidden="true">
        <MaterialBackdrop />
      </div>
      <div aria-hidden="true" className={styles.engraving}>
        <div className={styles.stencil}><i/><i/><i/></div>
        <svg viewBox="0 0 200 100" className={styles.chart}>
          <path d="M9 20 44 45 81 37 107 62 156 72 184 49 M44 45 55 87 107 62 M81 37 115 14 184 49"/>
          <g>{[[9,20],[44,45],[81,37],[107,62],[156,72],[184,49],[55,87],[115,14]].map(([x,y])=><rect key={x} x={x-1.5} y={y-1.5} width="3" height="3"/>)}</g>
        </svg>
        <svg viewBox="0 0 200 100" className={styles.chart}>
          <path d="m8 75 38-35 43 13 35-29 51 9 17 21 M46 40l9-25 69 9 M89 53l45 28 41-48"/>
          <g>{[[8,75],[46,40],[89,53],[124,24],[175,33],[192,54],[55,15],[134,81]].map(([x,y])=><rect key={x} x={x-1.5} y={y-1.5} width="3" height="3"/>)}</g>
        </svg>
      </div>
      <div className={styles.portal} aria-hidden="true">
        {/* The same source and rectangle as the gallery image at the handoff. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={paintingRef} src="/gallery/styles/oil-impasto.webp" alt="" width="512" height="512"/>
        <canvas ref={flightRef} />
      </div>
      <div className={styles.marks} aria-hidden="true"><i/><i/><i/><i/></div>
      <div className={styles.field}>
        <canvas ref={fieldRef} aria-hidden="true"/>
        <h1 ref={headingRef} aria-label="PROMPT">PROMPT</h1>
      </div>
      <a href="#collection" className={styles.arrow} aria-label="Scroll to the next scene" onClick={e=>jump(e,false)}>
        <span className={styles.scrollCue} aria-hidden="true"><i/><b/></span>
      </a>
      <footer className={styles.footer}>
        <span><i className={styles.lamp} aria-hidden="true"/>STATUS <b>READY</b></span>
        <span>SIGNAL <span className={styles.meter} ref={meterRef} aria-hidden="true">{Array.from({length:13},(_,i)=><i key={i}/>)}</span></span>
        <span>ARCHIVE <b>ONLINE</b></span>
      </footer>
    </div>
  </section>
}
