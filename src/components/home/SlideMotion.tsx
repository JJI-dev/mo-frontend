'use client'

/*
  메인 슬라이드 모션 — 인트로(HomeMotion, CURSOR → MOUSE)와 같은 언어
  흰 배경 · 검정 실루엣 · 모노 HUD · 찌모 쥐(옆모습 · 둥근 귀 · 수염 · 꼬인 꼬리)

  WHEEL (WORKSPACE) 찌모가 쳇바퀴(=마우스 휠)를 돌리면 벨트로 연결된 화면이 스크롤됨
  (01 작도 · 달리기 장면은 HomeMotion)
*/
import { useEffect, useRef } from 'react'
import {
  INK, MONO, clamp, ease, backOut, seg, hash, setSpacing,
  fillMascot, drawRope, tailPoints,
} from './motionKit'

export type SlideMotionVariant = 'wheel'

type Ptr = { x: number; y: number; t: number }
type Scene = {
  name: string
  loop: number
  resize?: (w: number, h: number) => void
  draw: (c: CanvasRenderingContext2D, w: number, h: number, t: number, dt: number, ptr: Ptr) => void
}

/* ─── WHEEL ─────────────────────────────────────── */
/*
  마우스 휠 = 쳇바퀴. 찌모가 쳇바퀴를 돌리면 벨트로 연결된 화면이 스크롤됨.
  달림 → 전력질주 → 바퀴에 실려 한 바퀴 → 어지러움 → 다시 달림 (12s 루프)
*/
function wheelScene(): Scene {
  const LOOP = 12
  let theta = 0, omega = 1.8, scroll = 0
  const target = (p: number) =>
    p < 6 ? 1.8 : p < 7.4 ? 5.2 : p < 8.8 ? 4.6 : p < 10.4 ? 0.15 : 1.8
  return {
    name: 'WHEEL',
    loop: LOOP,
    draw(c, w, h, t, dt) {
      const p = t % LOOP
      const mobile = w <= 768
      omega += (target(p) - omega) * (1 - Math.exp(-dt * (p > 8.8 && p < 10.4 ? 1.6 : 2.6)))
      theta += omega * dt
      const WR = mobile ? Math.min(w * 0.3, h * 0.2) : Math.min(h * 0.26, w * 0.17)
      const screenW = WR * 1.25, gapW = WR * 0.7
      // 전체 구성(바퀴 + 벨트 + 화면) 가운데 정렬
      const totalW = WR * 2 + gapW + screenW
      const wx = w / 2 - totalW / 2 + WR
      const wy = mobile ? h * 0.42 : h * 0.47
      const ground = wy + WR * 1.28
      const inner = WR * 0.9
      const hubR = WR * 0.12
      const pulX = wx + WR + gapW * 0.55, pulR = hubR
      scroll += omega * dt * WR * 0.9

      c.lineCap = 'round'; c.lineJoin = 'round'
      // 바닥
      c.strokeStyle = INK; c.lineWidth = 1.2
      c.beginPath(); c.moveTo(wx - WR * 1.5, ground); c.lineTo(wx + WR + gapW + screenW + WR * 0.3, ground); c.stroke()
      // 스탠드 (A 프레임)
      c.lineWidth = 2
      c.beginPath()
      c.moveTo(wx - WR * 0.55, ground); c.lineTo(wx, wy); c.lineTo(wx + WR * 0.55, ground)
      c.stroke()

      // 쳇바퀴: 두 겹 림 + 가로대 + 스포크
      c.save(); c.translate(wx, wy); c.rotate(theta)
      c.lineWidth = 1.6
      c.beginPath(); c.arc(0, 0, WR, 0, Math.PI * 2); c.stroke()
      c.lineWidth = 1
      c.beginPath(); c.arc(0, 0, inner, 0, Math.PI * 2); c.stroke()
      const RUNGS = 40
      c.beginPath()
      for (let i = 0; i < RUNGS; i++) {
        const a = (i / RUNGS) * Math.PI * 2
        c.moveTo(Math.cos(a) * inner, Math.sin(a) * inner); c.lineTo(Math.cos(a) * WR, Math.sin(a) * WR)
      }
      c.stroke()
      c.strokeStyle = 'rgba(0,0,0,0.5)'
      c.beginPath()
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2
        c.moveTo(Math.cos(a) * hubR, Math.sin(a) * hubR); c.lineTo(Math.cos(a) * inner, Math.sin(a) * inner)
      }
      c.stroke()
      c.restore()
      // 허브 풀리
      c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 1.4
      c.beginPath(); c.arc(wx, wy, hubR, 0, Math.PI * 2); c.fill(); c.stroke()
      c.fillStyle = INK; c.beginPath(); c.arc(wx, wy, hubR * 0.25, 0, Math.PI * 2); c.fill()

      // 속도선 (전력질주)
      const fast = clamp((omega - 2.4) / 2.4)
      if (fast > 0) {
        c.strokeStyle = `rgba(0,0,0,${0.35 * fast})`; c.lineWidth = 1
        for (let i = 0; i < 5; i++) {
          const a = Math.PI / 2 + 0.55 + i * 0.16 + Math.sin(t * 13 + i) * 0.03
          c.beginPath(); c.arc(wx, wy, inner - WR * 0.12 - i * WR * 0.035, a, a + 0.35 * fast); c.stroke()
        }
      }

      // 벨트 → 풀리 → 화면
      c.save()
      c.strokeStyle = INK; c.lineWidth = 1.2
      c.setLineDash([5, 4]); c.lineDashOffset = -theta * hubR
      c.beginPath()
      c.moveTo(wx, wy - hubR); c.lineTo(pulX, wy - pulR)
      c.stroke()
      c.lineDashOffset = theta * hubR
      c.beginPath(); c.moveTo(wx, wy + hubR); c.lineTo(pulX, wy + pulR); c.stroke()
      c.restore()
      c.save(); c.translate(pulX, wy); c.rotate(theta)
      c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 1.4
      c.beginPath(); c.arc(0, 0, pulR, 0, Math.PI * 2); c.fill(); c.stroke()
      c.beginPath(); c.moveTo(-pulR, 0); c.lineTo(pulR, 0); c.stroke()
      c.restore()
      // 풀리 → 화면 축
      const sx = wx + WR + gapW, sh = WR * 2.1, sy = wy - sh / 2
      c.lineWidth = 1.2
      c.beginPath(); c.moveTo(pulX + pulR, wy); c.lineTo(sx, wy); c.stroke()
      // 화면 스탠드
      c.beginPath(); c.moveTo(sx + screenW / 2, sy + sh); c.lineTo(sx + screenW / 2, ground); c.stroke()

      // 화면 — 스크롤되는 레이아웃
      c.save()
      c.fillStyle = '#fff'; c.fillRect(sx, sy, screenW, sh)
      c.beginPath(); c.rect(sx, sy, screenW, sh); c.clip()
      const bar = sh * 0.085
      const pad = screenW * 0.1, cw = screenW - pad * 2 - 8
      const rowH = sh * 0.07
      const first = Math.floor(scroll / rowH) - 1
      for (let i = first; i < first + Math.ceil(sh / rowH) + 3; i++) {
        const y = sy + bar + i * rowH - scroll + rowH * 0.5
        const kind = hash(i * 1.37)
        if (kind < 0.16 && hash(i - 1) >= 0.16) {
          // 이미지 블록 (3행)
          c.fillStyle = 'rgba(0,0,0,0.09)'
          c.fillRect(sx + pad, y, cw, rowH * 2.6)
          c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 1
          c.beginPath(); c.moveTo(sx + pad, y + rowH * 2.6); c.lineTo(sx + pad + cw * 0.4, y + rowH * 1.2); c.lineTo(sx + pad + cw * 0.65, y + rowH * 2); c.lineTo(sx + pad + cw, y + rowH * 0.8); c.stroke()
        } else if (kind < 0.16 || hash((i - 1) * 1.37) < 0.16 || hash((i - 2) * 1.37) < 0.16) {
          continue
        } else {
          const head = kind > 0.86
          c.fillStyle = head ? INK : 'rgba(0,0,0,0.28)'
          const ww = cw * (head ? 0.55 : 0.45 + 0.55 * hash(i * 3.1))
          c.fillRect(sx + pad, y + rowH * 0.3, ww, head ? rowH * 0.4 : rowH * 0.18)
        }
      }
      c.restore()
      // 화면 프레임 + 상단 바 + 스크롤바
      c.strokeStyle = INK; c.lineWidth = 1.4
      c.fillStyle = '#fff'; c.fillRect(sx, sy, screenW, bar)
      c.strokeRect(sx, sy, screenW, sh)
      c.beginPath(); c.moveTo(sx, sy + bar); c.lineTo(sx + screenW, sy + bar); c.stroke()
      c.fillStyle = INK
      for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(sx + bar * 0.5 + i * bar * 0.42, sy + bar / 2, bar * 0.12, 0, Math.PI * 2); c.fill() }
      const trackH = sh - bar - 8, thumbH = trackH * 0.22
      const ty = sy + bar + 4 + ((scroll / (WR * 9)) % 1) * (trackH - thumbH)
      c.fillRect(sx + screenW - 6, ty, 3, thumbH)

      // 찌모 — 쳇바퀴 안
      const r = WR * 0.2
      const carry = p >= 7.4 && p < 8.8 ? Math.PI * 2 * ease(seg(p, 7.4, 8.8)) : 0
      const dizzy = p >= 8.8 && p < 10.6
      const fall = dizzy ? backOut(seg(p, 8.8, 9.2)) : 1
      const slide = dizzy ? -r * 0.6 * Math.sin(Math.PI * seg(p, 8.8, 9.6)) : 0
      const running = !dizzy
      const step = theta * 7
      const hop = running ? Math.abs(Math.sin(step)) * r * (0.1 + 0.08 * fast) : 0
      c.save()
      c.translate(wx, wy); c.rotate(carry)
      // 림 안쪽 바닥 = (0, inner)
      const bx = slide, by = inner - r * 0.91 - hop
      c.save(); c.translate(bx, inner); c.rotate(slide / inner); c.translate(-bx, -inner)
      drawRope(c, tailPoints(bx, by, r, 1, t, 2.2 + fast * 0.6, 0.25 + fast * 0.1, 22), t, r * 0.15)
      const lean = running ? -0.08 - 0.12 * fast : -0.05 * (1 - fall)
      c.translate(bx, inner); c.rotate(lean); c.translate(-bx, -inner)
      fillMascot(c, bx, by, r, {
        step: running ? step : 0,
        blink: dizzy ? 0.15 : (t % 3.3) < 0.1 ? 0.12 : 1,
        earWiggle: running ? Math.sin(step * 0.5) * (0.3 + fast * 0.3) : Math.sin(t * 6) * 0.2,
        whisker: 1 + Math.sin(t * 9) * 0.05,
      })
      // 어지러움 — 머리 위 소용돌이
      if (dizzy) {
        const dk = seg(p, 9.0, 9.3) * (1 - seg(p, 10.2, 10.6))
        c.strokeStyle = `rgba(0,0,0,${dk})`; c.lineWidth = 1.2
        const hx = bx + r * 0.6, hy = by - r * 1.55
        c.beginPath()
        for (let i = 0; i <= 50; i++) {
          const a = i * 0.28 + t * 8, rad = r * 0.04 + i * r * 0.009
          const x = hx + Math.cos(a) * rad * 1.4, y = hy + Math.sin(a) * rad * 0.5
          if (i) c.lineTo(x, y); else c.moveTo(x, y)
        }
        c.stroke()
      }
      c.restore()
      c.restore()

      // 라벨
      c.font = MONO; setSpacing(c, 2); c.textBaseline = 'top'
      c.fillStyle = 'rgba(0,0,0,0.45)'
      c.textAlign = 'center'
      const state = p < 6 ? 'RUNNING' : p < 7.4 ? 'SPRINT' : p < 8.8 ? 'LOOP!' : p < 10.4 ? 'DIZZY' : 'RUNNING'
      c.fillText(`SCROLL WHEEL — ${state}`, wx, ground + 16)
      c.fillStyle = 'rgba(0,0,0,0.35)'
      c.fillText(`RPM ${String(Math.round(omega * 9.55)).padStart(3, '0')}`, wx, ground + 32)
      c.textAlign = 'left'
      c.fillText(`${String(Math.floor(scroll)).padStart(6, '0')} PX`, sx, ground + 16)
    },
  }
}

const FACTORIES: Record<SlideMotionVariant, () => Scene> = {
  wheel: wheelScene,
}

/* ─── component ─────────────────────────────────── */
export default function SlideMotion({
  variant, index, label, active = true,
}: { variant: SlideMotionVariant; index: number; label: string; active?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const activeRef = useRef(active)
  const kickRef = useRef<() => void>(() => {})

  useEffect(() => {
    activeRef.current = active
    if (active) kickRef.current()
  }, [active])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const scene = FACTORIES[variant]()
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let W = 0, H = 0, dpr = 1
    let time = 0, last = 0, raf = 0
    const ptr: Ptr = { x: 0, y: 0, t: -10 }

    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1)
      W = canvas.clientWidth; H = canvas.clientHeight
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr)
      scene.resize?.(W, H)
    }

    const hud = (c: CanvasRenderingContext2D) => {
      c.globalAlpha = 1
      c.font = MONO; setSpacing(c, 1.5)
      c.textAlign = 'right'; c.textBaseline = 'top'
      const x = W - (W <= 768 ? 20 : 48)
      const lt = time % scene.loop
      const ss = String(Math.floor(lt)).padStart(2, '0')
      const ff = String(Math.floor((lt % 1) * 30)).padStart(2, '0')
      c.fillStyle = 'rgba(0,0,0,0.55)'
      c.fillText(`JJI MO — MOTION STUDY ${String(index).padStart(2, '0')}`, x, 26)
      c.fillStyle = 'rgba(0,0,0,0.35)'
      c.fillText(`${label} · ${scene.name}   00:${ss}:${ff}`, x, 42)
      c.fillStyle = 'rgba(0,0,0,0.1)'; c.fillRect(x - 180, 62, 180, 1)
      c.fillStyle = INK; c.fillRect(x - 180, 62, 180 * (lt / scene.loop), 1)
    }

    const render = (dt: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      ctx.setLineDash([])
      ctx.clearRect(0, 0, W, H)
      ctx.save()
      scene.draw(ctx, W, H, time, dt, ptr)
      ctx.restore()
      hud(ctx)
    }

    const frame = (now: number) => {
      if (!activeRef.current) { raf = 0; return }
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
      last = now
      time += dt
      render(dt)
      raf = requestAnimationFrame(frame)
    }
    const kick = () => {
      if (reduced) { time = scene.loop * 0.6; render(0); return }
      if (raf) return
      last = 0
      raf = requestAnimationFrame(frame)
    }
    kickRef.current = kick

    const onMove = (e: PointerEvent) => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.t = time }
    const onResize = () => { resize(); if (!raf) render(0) }
    resize()
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('resize', onResize)
    kick()
    return () => {
      cancelAnimationFrame(raf); raf = 0
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('resize', onResize)
      kickRef.current = () => {}
    }
  }, [variant, index, label])

  return <canvas ref={canvasRef} className="home-motion-canvas" aria-hidden="true" />
}
