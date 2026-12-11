'use client'

/* 커서 라벨 — data-cursor="..." 가 붙은 요소 위에서 커서 옆에 원형 라벨이 살짝 늦게 따라다님 (Work · Blog) */
import { useEffect, useRef } from 'react'

export default function CursorLabel() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || !matchMedia('(hover: hover) and (pointer: fine)').matches) return
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0, shown = false
    const loop = () => {
      x += (tx - x) * 0.2; y += (ty - y) * 0.2
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.2 ? requestAnimationFrame(loop) : 0
    }
    const move = (e: PointerEvent) => {
      const t = (e.target as Element | null)?.closest?.('[data-cursor]') as HTMLElement | null
      tx = e.clientX; ty = e.clientY
      if (t && !shown) { shown = true; x = tx; y = ty; el.textContent = t.dataset.cursor ?? ''; el.classList.add('on'); document.documentElement.classList.add('has-cursor-label') }
      else if (!t && shown) { shown = false; el.classList.remove('on'); document.documentElement.classList.remove('has-cursor-label') }
      if (!raf) raf = requestAnimationFrame(loop)
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => { window.removeEventListener('pointermove', move); cancelAnimationFrame(raf); document.documentElement.classList.remove('has-cursor-label') }
  }, [])
  return <div ref={ref} className="wk-cursor" aria-hidden="true" />
}

