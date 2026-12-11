'use client'

/*
  Work LATEST 오른쪽 — 위에 앉은 찌모와 아래로 늘어진 꼬리
  꼬리 길이 = 작품 진행도 (스크롤할수록 길어짐), 꼬리 끝에 현재 번호.
  꼬리는 늘 살랑거리고, 스크롤하면 더 크게 출렁임. 작품이 바뀌면 귀를 쫑긋.
*/
import { useEffect, useRef, type RefObject } from 'react'
import { fillMascot, drawRope, clamp, lerp, type Pt } from '@/components/home/motionKit'

export default function WorkTail({ progress, label }: { progress: RefObject<number>; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const labelRef = useRef(label)
  useEffect(() => { labelRef.current = label }, [label])

  useEffect(() => {
    const cv = ref.current
    const c = cv?.getContext('2d')
    if (!cv || !c) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    let W = 0, H = 0, dpr = 1, raf = 0, t = 0, last = 0, shown = 0, prevP = 0, energy = 0, prevLabel = labelRef.current, ear = 0
    const resize = () => {
      dpr = Math.min(2, devicePixelRatio || 1)
      W = cv.clientWidth; H = cv.clientHeight
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr)
    }
    const draw = () => {
      c.setTransform(dpr, 0, 0, dpr, 0, 0)
      c.clearRect(0, 0, W, H)
      const p = clamp(progress.current ?? 0)
      shown += (p - shown) * 0.12
      energy = Math.max(energy * 0.94, Math.min(1, Math.abs(p - prevP) * 40))
      prevP = p
      if (labelRef.current !== prevLabel) { prevLabel = labelRef.current; ear = 1 }
      ear *= 0.9
      const R = 15, cx = W * 0.42, cy = R * 1.6
      // 꼬리: 엉덩이에서 시작해 아래로 늘어짐
      const root = { x: cx + R * 1.15, y: cy + R * 0.45 }
      const L = lerp(H * 0.18, H - root.y - 34, shown)
      const N = 40, pts: Pt[] = []
      const amp = 7 + energy * 14
      for (let i = 0; i <= N; i++) {
        const u = i / N
        const bend = Math.min(1, u * 5)                         // 처음엔 옆으로 나왔다가 아래로
        pts.push({
          x: root.x + R * 0.9 * bend + Math.sin(u * 7 - t * 2.2 - shown * 14) * amp * u,
          y: root.y + u * L,
        })
      }
      // 끝은 살짝 말림
      const tip = pts[N]
      for (let k = 1; k <= 8; k++) {
        const a = (k / 8) * Math.PI * 1.1
        pts.push({ x: tip.x - Math.sin(a) * 6, y: tip.y + (1 - Math.cos(a)) * 6 })
      }
      drawRope(c, pts, t, 4.2)
      fillMascot(c, cx, cy, R, {
        facing: -1,
        blink: (t % 3.4) < 0.1 ? 0.12 : 1,
        earWiggle: Math.sin(t * 18) * ear * 0.8,
        whisker: 1 + Math.sin(t * 7) * 0.05,
      })
      // 번호
      c.font = "400 11px 'Fira Code', ui-monospace, monospace"
      c.fillStyle = '#111'; c.textAlign = 'right'; c.textBaseline = 'middle'
      c.fillText(labelRef.current, tip.x - 14, tip.y + 6)
    }
    const frame = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
      last = now; t += dt
      draw()
      raf = requestAnimationFrame(frame)
    }
    resize()
    if (reduced) { shown = progress.current ?? 0; draw() } else raf = requestAnimationFrame(frame)
    const ro = new ResizeObserver(resize); ro.observe(cv)
    return () => { cancelAnimationFrame(raf); ro.disconnect() }
  }, [progress])

  return <canvas ref={ref} className="wl-tail" aria-hidden="true" />
}
