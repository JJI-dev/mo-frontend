'use client'

import { useEffect, useRef } from 'react'

const INTERACTIVE = 'a, button, [role="button"], .work-item'

export default function CursorAnimation() {
  const dotRef  = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // 터치 전용 기기에서는 커스텀 커서 사용 안 함
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return

    const dot  = dotRef.current
    const ring = ringRef.current
    if (!dot || !ring) return

    let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0, raf = 0
    let shown = false

    const setVisible = (v: boolean) => {
      dot.classList.toggle('visible', v)
      ring.classList.toggle('visible', v)
    }
    const setHovered = (v: boolean) => {
      dot.classList.toggle('hovered', v)
      ring.classList.toggle('hovered', v)
    }

    // 호버 상태를 매 이동마다 '현재 포인터 아래 요소' 기준으로 다시 계산
    // → 링크 클릭으로 페이지가 바뀌어 요소가 사라져도 hovered에 갇히지 않음
    const syncHover = (x: number, y: number) => {
      const el = document.elementFromPoint(x, y)
      setHovered(!!el?.closest(INTERACTIVE))
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      mouseX = e.clientX
      mouseY = e.clientY
      if (!shown) { ringX = mouseX; ringY = mouseY; shown = true }
      dot.style.left = mouseX + 'px'
      dot.style.top  = mouseY + 'px'
      setVisible(true)
      syncHover(mouseX, mouseY)
    }

    const animate = () => {
      ringX += (mouseX - ringX) * 0.12
      ringY += (mouseY - ringY) * 0.12
      ring.style.left = ringX + 'px'
      ring.style.top  = ringY + 'px'
      raf = requestAnimationFrame(animate)
    }

    // 창 밖으로 나갈 때만 숨김 (문서 루트의 mouseleave)
    const onLeave = () => setVisible(false)
    const onEnter = () => { if (shown) setVisible(true) }
    // 스크롤/페이지 전환으로 포인터 아래 요소가 바뀌면 호버 재계산
    const resync = () => { if (shown) syncHover(mouseX, mouseY) }

    const root = document.documentElement
    window.addEventListener('pointermove', onMove, { passive: true })
    root.addEventListener('mouseleave', onLeave)
    root.addEventListener('mouseenter', onEnter)
    window.addEventListener('scroll', resync, { passive: true })
    window.addEventListener('wheel', resync, { passive: true })
    window.addEventListener('popstate', resync)
    const mo = new MutationObserver(resync)
    mo.observe(document.body, { childList: true, subtree: true })
    raf = requestAnimationFrame(animate)

    return () => {
      window.removeEventListener('pointermove', onMove)
      root.removeEventListener('mouseleave', onLeave)
      root.removeEventListener('mouseenter', onEnter)
      window.removeEventListener('scroll', resync)
      window.removeEventListener('wheel', resync)
      window.removeEventListener('popstate', resync)
      mo.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <>
      <div ref={dotRef}  className="cursor-dot"  />
      <div ref={ringRef} className="cursor-ring" />
    </>
  )
}
