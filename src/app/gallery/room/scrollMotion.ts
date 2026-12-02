// The browser owns the scroll distance. Both cameras share the small amount
// of travel still to be shown, including while crossing into the gallery.
type ScrollListener = (position: number) => void
const listeners = new Set<ScrollListener>()
let position = 0, target = 0, nativeY = 0, frame = 0, lastTick = 0
let reduced: MediaQueryList | undefined
let coarse: MediaQueryList | undefined

export function scrollPosition() {
  return listeners.size ? position : window.scrollY
}

function notify() {
  listeners.forEach(listener => listener(position))
}

function sync() {
  cancelAnimationFrame(frame)
  frame = 0
  position = target = nativeY = window.scrollY
  notify()
}

// The battery already animates the native position and has an exact end frame.
export function scrollDirectlyTo(y: number) {
  window.scrollTo({top: y, behavior: 'instant'})
  sync()
}

function coast(now: number) {
  const elapsed = Math.max(0, now - lastTick)
  lastTick = now
  const remaining = (target - position) * Math.exp(-elapsed / (coarse?.matches ? 68 : 115))
  if (Math.abs(remaining) < .4) {
    frame = 0
    position = target
  } else {
    position = target - remaining
    frame = requestAnimationFrame(coast)
  }
  notify()
}

function onScroll() {
  const next = window.scrollY
  const delta = next - nativeY
  if (!delta) return
  if (reduced?.matches || document.hidden || Math.abs(delta) > innerHeight * .8) {
    sync()
    return
  }
  // When a reversal is smaller than the unfinished glide, start the new
  // gesture at the visible picture. Recover that small offset during later
  // input, so letting go can never make the camera rebound the wrong way.
  const recovery = Math.abs(delta) * .5
  if ((target - position) * delta < 0) {
    target = position + delta
  } else {
    const correction = Math.max(-recovery, Math.min(recovery, nativeY - target))
    target += delta + correction
  }
  nativeY = next
  if (target !== nativeY) {
    const bottom = document.documentElement.scrollHeight - innerHeight
    target = next <= 0 || next >= bottom ? next : Math.max(0, Math.min(bottom, target))
  }
  // Show part of each input immediately. Limit the rest so a fast trackpad
  // or a phone's native fling cannot leave the picture a whole scene behind.
  const maxLag = Math.min(coarse?.matches ? 48 : 96, innerHeight * .11)
  const gap = target - position
  const immediate = Math.min(Math.abs(gap), Math.abs(delta) * .34) * Math.sign(gap)
  const remaining = gap - immediate
  position = target - Math.max(-maxLag, Math.min(maxLag, remaining))
  if (!frame) {
    lastTick = performance.now()
    frame = requestAnimationFrame(coast)
  }
  notify()
}

export function observeScroll(listener: ScrollListener) {
  if (!listeners.size) {
    position = target = nativeY = window.scrollY
    reduced = matchMedia('(prefers-reduced-motion: reduce)')
    coarse = matchMedia('(pointer: coarse)')
    window.addEventListener('scroll', onScroll, {passive: true})
    window.addEventListener('pageshow', sync)
    document.addEventListener('visibilitychange', sync)
    reduced.addEventListener('change', sync)
  }
  listeners.add(listener)
  listener(position)
  return () => {
    listeners.delete(listener)
    if (listeners.size) return
    cancelAnimationFrame(frame)
    frame = 0
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('pageshow', sync)
    document.removeEventListener('visibilitychange', sync)
    reduced?.removeEventListener('change', sync)
  }
}
