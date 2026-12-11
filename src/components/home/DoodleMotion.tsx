'use client'

/*
  메인 1-2 가운데 모션 — 손그림 찌모
  로고의 손그림 선을 한 획씩 다시 그리고 → + − 낙서 → 깡충 두 번(귀 펄럭, 꼬리 살랑) → 지우고 다시.
  선은 8fps 로 미세하게 떨려서(boiling line) 손으로 그린 애니메이션처럼 보임. 9s 루프.
*/
import { useEffect, useRef } from 'react'

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a))
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)

/* Header 로고와 같은 선 (viewBox 0 0 107 67) */
export const P = {
  brow: 'M44.6943 22.9519C44.9846 22.7519 45.957 22.1236 47.5263 21.7745C48.4813 21.562 49.8153 21.9802 51.3012 22.8128C51.8668 23.1352 52.3185 23.4249 52.6883 23.691C52.865 23.8032 53.0194 23.8692 53.412 24.1369',
  tail: 'M73.0171 46.7973C73.9925 47.4006 76.0064 48.11 82.9004 47.9326C86.6236 47.8367 89.3496 45.8474 91.0474 44.3658C91.7842 43.7229 92.3838 42.9108 93.1859 42.3508C94.44 41.4753 96.2488 42.3379 100.767 44.0816C101.703 44.4263 101.973 44.5014 102.274 44.6276C102.575 44.7537 102.898 44.9288 103.477 45.5639',
  body: 'M29.7793 34.6227C29.6952 34.7355 29.3716 35.16 28.6877 36.0393C27.7773 37.21 26.9171 38.3816 26.2302 39.6453C25.3253 41.3102 24.7941 43.3286 24.4546 45.2739C24.1141 47.2246 24.2676 48.588 24.3789 49.4245C24.5403 50.6373 25.0489 52.1986 25.7467 53.8817C26.4388 55.5512 27.8588 57.0677 29.2982 58.5176C30.4498 59.6777 31.3232 60.1354 31.7905 60.4192C32.3952 60.7864 33.6269 61.2864 35.1509 61.8552C36.2384 62.2612 37.4092 62.4416 38.6812 62.662C40.3992 62.9596 42.3308 63.11 43.9145 63.3105C46.1721 63.5963 47.3902 63.7796 48.9178 63.8804C51.1207 64.0258 52.7335 64.0088 53.0198 63.9872C54.088 63.9067 55.9076 63.6354 58.0756 63.2403C59.228 63.0303 60.8292 62.5723 62.0508 62.1891C62.7851 61.9588 63.3185 61.6786 64.053 61.1324C64.6914 60.6577 65.5844 59.8254 66.3147 59.0605C67.0667 58.2729 67.5327 57.5793 68.0511 56.895C69.0356 55.5952 69.2979 55.0448 69.8856 54.0824C70.3916 53.2536 70.601 52.7854 70.7973 52.3029C71.0499 51.6824 71.2311 51.073 71.6159 49.222C71.8102 48.2871 71.7641 46.5784 71.7921 44.3868C71.8217 42.0628 71.904 41.2023 71.995 40.5449C72.0715 39.9921 72.1141 39.3586 72.2119 38.7175C72.3205 38.0061 72.3661 37.3431 72.3873 36.681C72.4081 36.3932 72.4224 35.6627 72.4293 34.6918C72.4363 34.3194 72.4501 34.1912 72.4644 33.7568',
  earR: 'M53.7446 22.465C54.0659 21.819 54.5528 20.927 55.2347 19.8114C55.9238 18.6842 57.8152 16.6212 60.9009 13.5158C62.502 11.9045 64.4041 10.4248 66.1974 9.05001C69.614 6.43059 71.8029 4.90611 72.4973 4.19042C73.0412 3.62988 73.3357 3.16541 73.6587 3.03207C74.2049 2.80665 74.8859 3.84511 76.8595 4.90594C78.4045 5.73641 81.1152 7.05825 82.8824 8.02912C85.4744 9.45309 87.1426 10.6412 89.0793 11.6037C92.9269 13.5159 95.8219 13.6584 96.8418 14.5168C97.0914 14.7269 97.075 15.0319 96.9822 15.3021C96.7779 15.8972 96.2096 16.3261 95.257 17.0319C93.3167 18.4696 90.5193 19.9782 88.2549 21.193C86.5225 22.1223 83.7474 23.7679 80.3947 25.4755C78.4589 26.4614 77.4389 27.6485 75.859 29.7527C73.8727 32.019 73.5205 32.729 73.3686 33.1799C73.2863 33.3964 73.1935 33.5881 72.9573 33.7857',
  earLin: 'M35.1665 4.80762C35.5151 5.95954 35.8638 7.11146 36.8604 9.38845C37.8571 11.6654 39.4913 15.0326 40.3767 16.9223C41.6317 19.6005 41.5698 20.6673 41.9327 21.4974C42.2063 21.8327 42.4942 22.1697 42.7795 22.4825C42.934 22.6181 43.1083 22.7067 43.4199 22.798',
  earL: 'M34.4886 3.78754C34.0249 3.75814 33.5612 3.72874 30.1112 4.14645C26.6611 4.56416 20.2387 5.42987 16.3745 6.06487C9.0031 7.27619 6.54729 9.34445 4.81842 10.2252C4.01945 10.6323 3.36203 10.8152 3.04851 11.0928C2.67596 11.4227 4.39241 13.5894 6.6949 16.762C8.69843 19.5227 11.9325 21.8251 15.0493 23.8946C17.5119 25.5299 19.2297 26.9679 21.0526 28.6004C25.1436 32.2641 26.2156 32.8211 27.1889 33.4825C27.4524 33.6451 27.7276 33.7905 27.9917 33.9526C28.2557 34.1148 28.5003 34.2892 29.3082 34.5571',
  // 낙서 + −
  plusH: 'M4 -10 C7 -10.4 10 -9.6 13 -10.1', plusV: 'M8.4 -14.6 C8.1 -11.5 8.8 -8.6 8.5 -5.6',
  minus: 'M92 -6 C95.5 -6.5 99 -5.6 102.5 -6.2',
  // 깡충할 때 바닥 표시
  hop1: 'M30 70 C34 69.4 38 70.4 42 69.8', hop2: 'M56 71 C60 70.4 64 71.4 68 70.8',
}
type Key = keyof typeof P
/* 그리는 순서와 시간 [시작, 끝] (초) */
const DRAW: [Key, number, number][] = [
  ['body', 0.2, 1.3], ['earL', 1.1, 1.8], ['earLin', 1.6, 2.0], ['brow', 1.9, 2.15],
  ['earR', 2.1, 2.9], ['tail', 2.8, 3.4], ['plusH', 3.5, 3.75], ['plusV', 3.7, 3.95], ['minus', 3.95, 4.25],
]
const LOOP = 9
const ERASE = [7.6, 8.4]
const HOPS = [4.6, 5.7]                 // 깡충 시작 시각
const HOP_D = 0.55

export default function DoodleMotion({ active = true }: { active?: boolean }) {
  const pathRefs = useRef<Partial<Record<Key, SVGPathElement | null>>>({})
  const mouseRef = useRef<SVGGElement>(null)
  const earLRef = useRef<SVGGElement>(null)
  const earRRef = useRef<SVGGElement>(null)
  const tailRef = useRef<SVGGElement>(null)
  const turbRef = useRef<SVGFETurbulenceElement>(null)
  const activeRef = useRef(active)
  const kickRef = useRef<() => void>(() => {})

  useEffect(() => {
    activeRef.current = active
    if (active) kickRef.current()
  }, [active])

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0, last = 0, time = 0, boilAcc = 0, seed = 1

    const draw = (t: number) => {
      const p = t % LOOP
      const erase = seg(p, ERASE[0], ERASE[1])
      DRAW.forEach(([k, a, b], i) => {
        const el = pathRefs.current[k]
        if (!el) return
        const d = easeOut(seg(p, a, b))
        // 지울 때는 나중에 그린 것부터
        const e = seg(erase, (DRAW.length - 1 - i) / DRAW.length * 0.6, (DRAW.length - 1 - i) / DRAW.length * 0.6 + 0.4)
        el.style.strokeDashoffset = String(e > 0 ? -e : 1 - d)
      })
      // 깡충
      let y = 0, sx = 1, sy = 1, flap = 0
      const mark = [0, 0]
      HOPS.forEach((h0, i) => {
        const k = seg(p, h0, h0 + HOP_D)
        if (k > 0 && k < 1) { y = -Math.sin(Math.PI * k) * 9; flap = Math.sin(Math.PI * k) }
        const pre = seg(p, h0 - 0.18, h0), land = seg(p, h0 + HOP_D, h0 + HOP_D + 0.2)
        if (pre > 0 && pre < 1) { const s = Math.sin(Math.PI * pre) * 0.1; sx = 1 + s; sy = 1 - s }
        if (land > 0 && land < 1) { const s = Math.sin(Math.PI * land) * 0.12; sx = 1 + s; sy = 1 - s; mark[i] = 1 - land }
      })
      mouseRef.current?.setAttribute('transform', `translate(53 64) scale(${sx} ${sy}) translate(-53 ${-64 + y})`)
      earLRef.current?.setAttribute('transform', `rotate(${-flap * 9} 29 34)`)
      earRRef.current?.setAttribute('transform', `rotate(${flap * 9} 73 33)`)
      const wag = p > 3.4 && p < ERASE[0] ? Math.sin(t * 5) * 6 : 0
      tailRef.current?.setAttribute('transform', `rotate(${wag} 73 46.8)`)
      ;(['hop1', 'hop2'] as Key[]).forEach((k, i) => {
        const el = pathRefs.current[k]
        if (el) { el.style.strokeDashoffset = String(1 - Math.min(1, mark[i] * 3)); el.style.opacity = String(mark[i]) }
      })
    }

    const frame = (now: number) => {
      if (!activeRef.current) { raf = 0; return }
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
      last = now; time += dt; boilAcc += dt
      // 8fps 로 선 떨림 (seed 교체)
      if (boilAcc > 0.125) { boilAcc = 0; seed = (seed % 4) + 1; turbRef.current?.setAttribute('seed', String(seed)) }
      draw(time)
      raf = requestAnimationFrame(frame)
    }
    const kick = () => {
      if (reduced) { draw(6.8); return }
      if (raf) return
      last = 0; raf = requestAnimationFrame(frame)
    }
    kickRef.current = kick
    draw(0)
    kick()
    return () => { cancelAnimationFrame(raf); raf = 0; kickRef.current = () => {} }
  }, [])

  const path = (k: Key) => (
    <path ref={el => { pathRefs.current[k] = el }} d={P[k]} pathLength={1}
      style={{ strokeDasharray: 1, strokeDashoffset: 1 }} />
  )

  return (
    <div className="dm-root">
      <svg viewBox="-14 -34 135 124" className="dm-svg" role="img" aria-label="손으로 그린 찌모가 그려지고 깡충 뛰는 모션">
        <defs>
          <filter id="dm-boil" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence ref={turbRef} type="fractalNoise" baseFrequency="0.045" numOctaves={2} seed={1} result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale={1.8} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
        <g filter="url(#dm-boil)" fill="none" stroke="#111" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
          <g ref={mouseRef}>
            {path('body')}
            <g ref={earLRef}>{path('earL')}{path('earLin')}</g>
            {path('brow')}
            <g ref={earRRef}>{path('earR')}</g>
            <g ref={tailRef}>{path('tail')}</g>
          </g>
          <g strokeWidth={2}>{path('plusH')}{path('plusV')}{path('minus')}</g>
          <g strokeWidth={1.6}>{path('hop1')}{path('hop2')}</g>
        </g>
      </svg>
    </div>
  )
}
