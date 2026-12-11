'use client'

/*
  메인 1-1 → 1-2 스크롤 시퀀스
  슬라이드 단계 step 0 → 1 이 되면 1.7초 동안 한 번에 재생
  1-1  풀블리드 사진 + "Plan + Design + Dev / 일 ( + − ) 감성"
  1-2  사진이 가운데 프레임으로 축소되며 위로 Work + − Vibe → Work/Vibe 가 왼쪽 위에 계단식으로 모이고
       프레임은 손그림 로고 모션(DoodleMotion)으로 전환
  away = 3번째 슬라이드가 덮은 상태 (모션 정지)
  사진은 간유리 질감(career 메인과 같은 방식), 커서 주변만 맑게 보이는 렌즈
*/
import { useEffect, useRef, useState } from 'react'
import DoodleMotion from './DoodleMotion'

const IMG_W = 1672, IMG_H = 941
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a))
type Box = { x: number; y: number; w: number; h: number }
const lerpBox = (A: Box, B: Box, t: number): Box => ({ x: lerp(A.x, B.x, t), y: lerp(A.y, B.y, t), w: lerp(A.w, B.w, t), h: lerp(A.h, B.h, t) })

export default function HomeHero({ step = 0, away = false }: { step?: 0 | 1; away?: boolean }) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const stepRef = useRef(step)
  const awayRef = useRef(away)
  const kickRef = useRef<() => void>(() => {})
  useEffect(() => { stepRef.current = step; awayRef.current = away; kickRef.current() }, [step, away])
  const frameRef = useRef<HTMLDivElement>(null)
  const photoRef = useRef<HTMLImageElement>(null)
  const overRef = useRef<HTMLDivElement>(null)
  const motionRef = useRef<HTMLDivElement>(null)
  const workRef = useRef<HTMLSpanElement>(null)
  const vibeRef = useRef<HTMLSpanElement>(null)
  const plusRef = useRef<HTMLSpanElement>(null)
  const minusRef = useRef<HTMLSpanElement>(null)
  const hintRef = useRef<HTMLDivElement>(null)
  const [motionOn, setMotionOn] = useState(false)
  const onRef = useRef(false)
  const stageRef = useRef<HTMLDivElement>(null)
  const lensRef = useRef<HTMLImageElement>(null)
  const photoRef2 = useRef<boolean | null>(null)

  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return
    let raf = 0

    // 슬라이드 단계(step 0 · 1)가 바뀌면 정해진 시간 동안 한 번에 재생 (스크롤 양과 무관)
    let cur = stepRef.current, from = cur, to = cur, t0 = 0
    const D = 1900
    const tick = (now: number) => {
      raf = 0
      if (stepRef.current !== to) { from = cur; to = stepRef.current; t0 = now }
      const k = to === from ? 1 : clamp((now - t0) / D)
      cur = from + (to - from) * k            // 안쪽 단계(축소 → 재배치)마다 이미 이징이 있어 선형으로
      layout(cur, !awayRef.current)
      if (k < 1) raf = requestAnimationFrame(tick)
    }

    const layout = (p: number, vis: boolean) => {
      const W = window.innerWidth, H = window.innerHeight
      const mobile = W <= 768
      // 첫 화면(사진)일 때 헤더를 흰색으로
      const onPhoto = p < 0.12 && vis
      if (onPhoto !== photoRef2.current) {
        photoRef2.current = onPhoto
        if (onPhoto) document.documentElement.dataset.hero = 'photo'
        else delete document.documentElement.dataset.hero
      }
      const a = ease(seg(p, 0.05, 0.42))   // 풀블리드 → 프레임
      const b = ease(seg(p, 0.55, 0.92))   // 프레임 → 정사각 모션

      // 큰 타이포 크기
      const F = mobile ? W * 0.17 : W * 0.068
      const wW = workRef.current?.offsetWidth ?? F * 2.4
      const vW = vibeRef.current?.offsetWidth ?? F * 2
      const capTop = F * 0.12                    // 줄 상단 여백 보정

      // 프레임 키프레임
      const K0: Box = { x: 0, y: 0, w: W, h: H }
      const K1: Box = mobile
        ? { x: W * 0.05, y: H * 0.16 + F * 1.1, w: W * 0.9, h: W * 0.9 / 1.45 }
        : { x: W * 0.139, y: H * 0.276, w: W * 0.728, h: H * 0.568 }
      const sqTopM = H * 0.12 + F * 1.9 + 16
      const K2: Box = mobile
        ? { x: W * 0.06, y: sqTopM, w: W * 0.88, h: Math.min(W * 0.88, H - sqTopM - 150) }
        : { x: W * 0.345, y: H * 0.188, w: W * 0.318, h: H * 0.592 }
      const fr = p < 0.5 ? lerpBox(K0, K1, a) : lerpBox(K1, K2, b)
      const f = frameRef.current
      if (f) {
        f.style.transform = `translate(${fr.x}px, ${fr.y}px)`
        f.style.width = `${fr.w}px`; f.style.height = `${fr.h}px`
      }
      // 사진(cover) 박스 → 오버레이가 카드 위치를 따라감
      const sc = Math.max(fr.w / IMG_W, fr.h / IMG_H)
      const iw = IMG_W * sc, ih = IMG_H * sc
      const ox = (fr.w - iw) * 0.5, oy = (fr.h - ih) * 0.6
      ;[photoRef.current, lensRef.current].forEach(ph => {
        if (!ph) return
        ph.style.transform = `translate(${ox}px, ${oy}px)`
        ph.style.width = `${iw}px`; ph.style.height = `${ih}px`
        ph.style.opacity = String(1 - seg(b, 0.15, 0.6))
      })
      const ov = overRef.current
      if (ov) {
        ov.style.transform = `translate(${ox}px, ${oy}px)`
        ov.style.width = `${iw}px`; ov.style.height = `${ih}px`
        ov.style.fontSize = `${iw / 100}px`        // 1em = 사진 폭의 1%
        ov.style.opacity = String(1 - seg(b, 0, 0.35))
      }
      if (motionRef.current) motionRef.current.style.opacity = String(seg(b, 0.3, 0.75))
      const on = b > 0.2 && vis
      if (on !== onRef.current) { onRef.current = on; setMotionOn(on) }

      // Work · + · − · Vibe
      const T1 = mobile
        ? { work: [W * 0.05, H * 0.16], vibe: [W * 0.95 - vW, H * 0.16], plus: [W * 0.47, H * 0.16 + F * 0.3], minus: [W * 0.53, H * 0.16 + F * 0.3] }
        : { work: [W * 0.139, H * 0.14], vibe: [W * 0.867 - vW, H * 0.14], plus: [W * 0.473, H * 0.188], minus: [W * 0.51, H * 0.188] }
      const T2 = mobile
        ? { work: [W * 0.06, H * 0.12], vibe: [W * 0.06 + wW * 0.62, H * 0.12 + F * 0.86], plus: [W * 0.06 + wW + 8, H * 0.12 + F * 0.22], minus: [W * 0.06 + wW * 0.62 - F * 0.42, H * 0.12 + F * 1.28] }
        : { work: [W * 0.033, H * 0.14], vibe: [W * 0.196, H * 0.226], plus: [W * 0.21, H * 0.175], minus: [W * 0.154, H * 0.285] }
      const place = (el: HTMLElement | null, k: 'work' | 'vibe' | 'plus' | 'minus', big: boolean) => {
        if (!el) return
        const x = lerp(T1[k][0], T2[k][0], b)
        const y = lerp(T1[k][1], T2[k][1], b) - (big ? capTop : 0) + (1 - a) * 40
        el.style.transform = `translate(${x}px, ${y}px)`
        el.style.opacity = String(a)
        if (big) el.style.fontSize = `${F}px`
      }
      place(workRef.current, 'work', true)
      place(vibeRef.current, 'vibe', true)
      const sym = mobile ? W * 0.05 : W * 0.022
      ;[plusRef.current, minusRef.current].forEach(el => { if (el) { el.style.width = `${sym}px`; el.style.height = `${sym}px` } })
      place(plusRef.current, 'plus', false)
      place(minusRef.current, 'minus', false)

      if (hintRef.current) hintRef.current.style.opacity = String(1 - seg(p, 0, 0.06))
    }
    const req = () => { if (!raf) raf = requestAnimationFrame(tick) }
    kickRef.current = req

    // 렌즈: 첫 화면에서 커서 주변만 질감 없이 맑게 (career 메인과 같은 방식)
    const lens = lensRef.current, frame = frameRef.current
    let lx = 0, ly = 0, tx = 0, ty = 0, lraf = 0
    const lloop = () => {
      lx += (tx - lx) * 0.18; ly += (ty - ly) * 0.18
      lens?.style.setProperty('--lx', `${lx.toFixed(1)}px`); lens?.style.setProperty('--ly', `${ly.toFixed(1)}px`)
      lraf = Math.abs(tx - lx) + Math.abs(ty - ly) > 0.3 ? requestAnimationFrame(lloop) : 0
    }
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches
    const onMove = (e: PointerEvent) => {
      if (!lens || !frame || !fine) return
      const r = lens.getBoundingClientRect()
      const inside = document.documentElement.dataset.hero === 'photo'
      lens.classList.toggle('on', inside)
      if (!inside) return
      tx = e.clientX - r.left; ty = e.clientY - r.top
      if (!lraf) lraf = requestAnimationFrame(lloop)
    }
    const onLeave = () => lens?.classList.remove('on')

    req()
    window.addEventListener('resize', req)
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    document.fonts?.ready.then(req).catch(() => {})
    return () => {
      cancelAnimationFrame(raf); cancelAnimationFrame(lraf)
      window.removeEventListener('resize', req)
      window.removeEventListener('pointermove', onMove); document.removeEventListener('pointerleave', onLeave)
      delete document.documentElement.dataset.hero
    }
  }, [])

  return (
    <section ref={wrapRef} className="hh-wrap" aria-label="Work + Vibe">
      <div ref={stageRef} className="hh-stage">
        <div ref={frameRef} className="hh-frame">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img ref={photoRef} src="/home/hero-frost.jpg" alt="Work + Vibe 카드가 놓인 책상" className="hh-photo" />
          {/* 커서 주변만 맑은 원본 */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img ref={lensRef} src="/home/hero.jpg" alt="" aria-hidden="true" className="hh-photo hh-lens" />
          <div ref={overRef} className="hh-over" aria-hidden="true">
            <span className="hh-o hh-plan" style={{ left: '47.1%', top: '32.6%' }}>Plan + Design + Dev</span>
            <span className="hh-o hh-ko" style={{ left: '47.5%', top: '40%' }}>일</span>
            <span className="hh-o hh-paren" style={{ left: '47.5%', top: '50%' }}>(<span className="hh-pm">+&nbsp;−</span>)</span>
            <span className="hh-o hh-ko" style={{ left: '47.5%', top: '60%' }}>감성</span>
          </div>
          <div ref={motionRef} className="hh-motion">
            <DoodleMotion active={motionOn} />
          </div>
        </div>

        <span ref={workRef} className="hh-big">Work</span>
        <span ref={vibeRef} className="hh-big">Vibe</span>
        <span ref={plusRef} className="hh-sym hh-sym-plus" aria-label="plus" />
        <span ref={minusRef} className="hh-sym hh-sym-minus" aria-label="minus" />

        <div ref={hintRef} className="hh-hint" aria-hidden="true">Scroll</div>
      </div>
    </section>
  )
}
