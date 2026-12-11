'use client'

/*
  메인 — 휠 · 스와이프 · 방향키 한 번에 한 장씩 넘어가는 풀페이지 슬라이드
  01  풀블리드 사진 + Plan + Design + Dev / 일 ( + − ) 감성
  02  사진이 프레임으로 축소 → Work + − Vibe, 가운데 손그림 모션   (1.9초 동안 한 번에 재생)
  03  단어로 만든 찌모 — 아래에서 올라오고 뒤 화면은 위로 밀리며 어두워짐
  →   한 번 더 내리면 푸터가 올라옴 (푸터일 때만 Top 버튼)
*/
import { useCallback, useEffect, useRef, useState } from 'react'
import Footer from '@/components/layout/Footer'
import HomeHero from '@/components/home/HomeHero'
import TypoMouse from '@/components/home/TypoMouse'

const LAST = 2
const LOCK = [0, 1900, 1150]            // 해당 슬라이드로 들어갈 때 잠금 시간(ms)

export default function HomePage() {
  const [idx, setIdx] = useState(0)
  const [footer, setFooter] = useState(false)
  const [footH, setFootH] = useState(0)
  const footRef = useRef<HTMLDivElement>(null)
  const lock = useRef(false)
  const state = useRef({ idx: 0, footer: false })
  useEffect(() => { state.current = { idx, footer } }, [idx, footer])

  const go = useCallback((dir: 1 | -1) => {
    if (lock.current) return
    const { idx: i, footer: f } = state.current
    let ms = 0
    if (dir > 0) {
      if (f) return
      if (i < LAST) { setIdx(i + 1); state.current.idx = i + 1; ms = LOCK[i + 1] }
      else { setFooter(true); state.current.footer = true; ms = 750 }
    } else {
      if (f) { setFooter(false); state.current.footer = false; ms = 750 }
      else if (i > 0) { setIdx(i - 1); state.current.idx = i - 1; ms = LOCK[i] }
      else return
    }
    lock.current = true
    window.setTimeout(() => { lock.current = false }, ms)
  }, [])

  useEffect(() => {
    const html = document.documentElement
    html.classList.add('page-home')
    const measure = () => setFootH(footRef.current?.offsetHeight ?? 0)
    const m0 = requestAnimationFrame(measure)
    let acc = 0, accT = 0
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const now = performance.now()
      if (now - accT > 200) acc = 0
      accT = now; acc += e.deltaY
      if (Math.abs(acc) > 24) { go(acc > 0 ? 1 : -1); acc = 0 }
    }
    let ty = 0
    const onTS = (e: TouchEvent) => { ty = e.touches[0].clientY }
    const onTE = (e: TouchEvent) => { const d = ty - e.changedTouches[0].clientY; if (Math.abs(d) > 50) go(d > 0 ? 1 : -1) }
    const onKey = (e: KeyboardEvent) => {
      if (['ArrowDown', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); go(1) }
      if (['ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); go(-1) }
    }
    const onReset = () => { setFooter(false); setIdx(0) }
    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('touchstart', onTS, { passive: true })
    window.addEventListener('touchend', onTE, { passive: true })
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', measure)
    window.addEventListener('home:reset', onReset)
    return () => {
      cancelAnimationFrame(m0)
      html.classList.remove('page-home', 'footer-in')
      window.removeEventListener('wheel', onWheel); window.removeEventListener('touchstart', onTS); window.removeEventListener('touchend', onTE)
      window.removeEventListener('keydown', onKey); window.removeEventListener('resize', measure); window.removeEventListener('home:reset', onReset)
    }
  }, [go])

  // 푸터가 보일 때만 Top 버튼
  useEffect(() => { document.documentElement.classList.toggle('footer-in', footer) }, [footer])

  return (
    <div className="hs-root">
      <div className="hs-track" style={{ transform: footer ? `translate3d(0, ${-footH}px, 0)` : 'none' }}>
        <section className="hs-view" aria-roledescription="carousel">
          <div className={'hs-layer hs-hero' + (idx === 2 ? ' back' : '')}>
            <HomeHero step={idx >= 1 ? 1 : 0} away={idx === 2 || footer} />
          </div>
          <div className={'hs-layer hs-typo' + (idx === 2 ? ' on' : '')} aria-hidden={idx !== 2}>
            <TypoMouse />
          </div>
          <nav className="hs-dots" aria-label="슬라이드">
            {[0, 1, 2].map(i => (
              <button key={i} className={i === idx ? 'on' : ''} aria-label={`슬라이드 ${i + 1}`}
                onClick={() => { if (!lock.current) { setFooter(false); setIdx(i); lock.current = true; window.setTimeout(() => { lock.current = false }, 1200) } }} />
            ))}
          </nav>
        </section>
        <div ref={footRef}><Footer /></div>
      </div>
    </div>
  )
}
