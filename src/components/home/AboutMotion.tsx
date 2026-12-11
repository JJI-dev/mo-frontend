'use client'

/*
  About 상단 모션 (기존 메인 01 모션을 옮김)
  찌모 쥐 마크 작도 → 작아지며 바닥선 위로 → 왼쪽에서 오른쪽으로 달리며 Branding ~ Development 를 남김
  → 끝에서 잠시 멈춤 → 치즈를 갉아먹고 쥐구멍으로 (무한 루프)
  흰 배경 · 검정 실루엣 · 모노 HUD (02–05 SlideMotion 과 같은 언어)
*/
import { useEffect, useRef } from 'react'
import {
  INK, MONO, clamp, lerp, ease, easeOut, backOut, seg, setSpacing,
  fillMascot, drawRope, tailPoints, mouseGeom, cubicAt, type Pt,
} from './motionKit'

type SceneFn = (c: CanvasRenderingContext2D, w: number, h: number, p: number, d: number, time: number) => void

/** 달리는 동안 바닥선 위에 남는 단어 */
const WORDS = ['Branding', 'UIUX Design', 'Web', 'Mobile', 'Development']

export default function AboutMotion({ active = true, index = 1, hud: showHud = false }: { active?: boolean; index?: number; hud?: boolean }) {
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
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let W = 0, H = 0, dpr = 1

    const R = () => Math.min(W, H) * 0.075           // 마스코트 크기

    /* (모프 제거) */
    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1)
      W = canvas.clientWidth; H = canvas.clientHeight
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr)
    }

    /* ─── 1. DRAW ─── 찌모 쥐 마크를 가이드·베지어로 작도 */
    const conLayout = () => {
      const mobile = W <= 768
      const Rc = mobile ? W * 0.17 : Math.min(H * 0.16, W * 0.12)
      // 몸통(시각 중심 0.15R)을 화면 정가운데로 — 꼬리는 왼쪽으로 뻗음
      return { Rc, cx: W * 0.5 - Rc * 0.15, cy: mobile ? H * 0.4 : H * 0.44 }
    }
    const conTail = (cx: number, cy: number, r: number) => {
      const T = mouseGeom(r).tail.map(q => ({ x: cx + q.x, y: cy + q.y }))
      const pts: Pt[] = []
      for (let i = 0; i <= 40; i++) pts.push(cubicAt(T, i / 40))
      return pts
    }
    /** 작도 장면. guide = 가이드·스와치 알파, mouse = 쥐 채움까지 그릴지 */
    const construct = (c: CanvasRenderingContext2D, w: number, p: number, t: number, guide = 1, mouse = true) => {
      const { Rc: R, cx, cy } = conLayout()
      const g = mouseGeom(R)
      const at = (q: Pt) => ({ x: cx + q.x, y: cy + q.y })
      const ground = cy + R * 0.91

      c.save()
      c.globalAlpha *= (1 - 0.7 * ease(seg(p, 4.4, 5.2))) * guide
      c.lineWidth = 1
      // 가이드: 바닥선 · 중심 축
      const ax = easeOut(seg(p, 0, 1))
      c.strokeStyle = 'rgba(0,0,0,0.35)'; c.setLineDash([3, 4])
      const L = R * 3.2 * ax
      c.beginPath()
      c.moveTo(cx - L, ground); c.lineTo(cx + L * 0.8, ground)
      c.moveTo(cx - L * 0.8, cy); c.lineTo(cx + L * 0.8, cy)
      c.moveTo(cx, cy - L * 0.55); c.lineTo(cx, cy + L * 0.45)
      c.stroke(); c.setLineDash([])
      // 귀 사다리꼴 (로고 귀) — 테두리가 한 바퀴 그려짐
      c.strokeStyle = INK
      const ek = easeOut(seg(p, 0.4, 1.3))
      if (ek > 0) {
        const E = at({ x: g.ear.x, y: g.ear.y })
        const P = g.ear.pts.map(q => ({ x: E.x + q.x, y: E.y + q.y }))
        const lens = P.map((q, i) => Math.hypot(P[(i + 1) % 4].x - q.x, P[(i + 1) % 4].y - q.y))
        let left = lens.reduce((x, y) => x + y, 0) * ek
        c.beginPath(); c.moveTo(P[0].x, P[0].y)
        for (let i = 0; i < 4 && left > 0; i++) {
          const q = P[(i + 1) % 4], u = Math.min(1, left / lens[i])
          c.lineTo(lerp(P[i].x, q.x, u), lerp(P[i].y, q.y, u)); left -= lens[i]
        }
        c.stroke()
        P.forEach((q, i) => { if (ek > i / 4) { c.fillStyle = '#fff'; c.fillRect(q.x - 3, q.y - 3, 6, 6); c.strokeRect(q.x - 3, q.y - 3, 6, 6) } })
        c.font = '500 9px ui-monospace, Menlo, monospace'; setSpacing(c, 1)
        c.fillStyle = 'rgba(0,0,0,0.55)'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'
        c.fillText('EAR — FLAT TIP', P[2].x + 10, P[2].y + 4)
      }
      // 몸통 베지어
      const handle = (a: Pt, b: Pt) => {
        c.strokeStyle = 'rgba(0,0,0,0.4)'
        c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke()
        c.fillStyle = '#fff'; c.strokeStyle = INK
        c.beginPath(); c.arc(b.x, b.y, 3, 0, Math.PI * 2); c.fill(); c.stroke()
      }
      const anchor = (q: Pt) => { c.fillStyle = '#fff'; c.strokeStyle = INK; c.fillRect(q.x - 3, q.y - 3, 6, 6); c.strokeRect(q.x - 3, q.y - 3, 6, 6) }
      const nb = g.body.length
      const bk = seg(p, 0.9, 2.5) * nb
      for (let s = 0; s < nb; s++) {
        const k = easeOut(clamp(bk - s))
        if (k <= 0) continue
        const sg = g.body[s].map(at)
        c.strokeStyle = INK
        c.beginPath()
        for (let i = 0; i <= 24 * k; i++) { const q = cubicAt(sg, i / 24); if (i === 0) c.moveTo(q.x, q.y); else c.lineTo(q.x, q.y) }
        c.stroke()
        const hk = k * (1 - seg(p, 3.2, 3.8))
        if (hk > 0) { c.save(); c.globalAlpha *= hk; handle(sg[0], sg[1]); handle(sg[3], sg[2]); c.restore() }
        anchor(sg[0])
      }
      // 꼬리 베지어
      const tk = easeOut(seg(p, 2.4, 3.2))
      if (tk > 0) {
        const T = g.tail.map(at)
        c.save(); c.globalAlpha *= tk; handle(T[0], T[1]); handle(T[3], T[2]); c.restore()
        c.strokeStyle = INK; c.setLineDash([2, 3])
        c.beginPath()
        for (let i = 0; i <= 40 * tk; i++) { const q = cubicAt(T, i / 40); if (i === 0) c.moveTo(q.x, q.y); else c.lineTo(q.x, q.y) }
        c.stroke(); c.setLineDash([])
        anchor(T[0]); if (tk > 0.9) anchor(T[3])
      }
      c.restore()

      // 채움 (중심에서 퍼지는 원형 와이프)
      const fk = ease(seg(p, 3.2, 4.2))
      if (mouse && fk > 0) {
        c.save()
        c.beginPath(); c.arc(cx, cy, R * 3.4 * fk, 0, Math.PI * 2); c.clip()
        drawRope(c, conTail(cx, cy, R), t, R * 0.15)
        const blink = Math.abs(p - 5.2) < 0.07 ? 0.12 : 1
        fillMascot(c, cx, cy, R, {
          eye: backOut(seg(p, 4.1, 4.5)), blink,
          whisker: easeOut(seg(p, 4.3, 4.9)),
          earWiggle: Math.sin(seg(p, 4.8, 5.4) * Math.PI * 3) * 0.25,
        })
        c.restore()
      }

      // 스와치 — 화면 가운데 정렬
      const sk = seg(p, 4.6, 5.4)
      if (sk > 0 && guide > 0) {
        const sz = Math.max(14, R * 0.2)
        const gap = Math.max(48, R * 0.75)
        const by = ground + R * 0.75
        const sw = [{ f: '#000', l: '#000000' }, { f: '#fff', l: '#FFFFFF' }, { f: '#bdbdbd', l: '#BDBDBD' }]
        const totalW = sw.length * sz + (sw.length - 1) * gap
        const x0 = w / 2 - totalW / 2
        c.font = '500 9px ui-monospace, Menlo, monospace'; setSpacing(c, 1)
        c.textAlign = 'center'; c.textBaseline = 'top'
        sw.forEach((s, i) => {
          const k = easeOut(seg(sk, i * 0.15, 0.6 + i * 0.15))
          const x = x0 + i * (sz + gap)
          c.save()
          c.globalAlpha *= k * guide
          c.fillStyle = s.f; c.fillRect(x, by, sz, sz)
          c.strokeStyle = INK; c.lineWidth = 1; c.strokeRect(x + 0.5, by + 0.5, sz - 1, sz - 1)
          c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillText(s.l, x + sz / 2, by + sz + 6)
          c.restore()
        })
      }
    }
    const DRAW_END = 5.8
    const draw: SceneFn = (c, w, h, p, d, time) => construct(c, w, p, time)

    /* 달리기 트랙 */
    const groundY = () => H / 2 + R() * 1.2
    const track = () => {
      const r = R() * 0.55
      const total = Math.min(W * 0.62, 900)
      const x0 = (W - total) / 2
      return { r, total, x0, startX: x0 + r * 1.2, endX: x0 + total - r * 1.6 }
    }

    /* ─── 2. SHRINK ─── 완성된 마크가 작아지며 바닥선 위로 내려앉음 */
    const shrink: SceneFn = (c, w, h, p, d, time) => {
      const k = ease(seg(p, 0.1, 1.3))
      // 가이드·스와치는 사라짐
      construct(c, w, DRAW_END, time, 1 - easeOut(seg(p, 0, 0.6)), false)
      const { Rc, cx, cy } = conLayout()
      const { r, x0, startX } = track()
      const lineY = groundY()
      const rr = lerp(Rc, r, k)
      const mx = lerp(cx, startX, k)
      const by = lerp(cy, lineY - r * 0.91, k) - Math.sin(Math.PI * k) * Rc * 0.25
      // 바닥선이 왼쪽에서 그어짐
      const lk = easeOut(seg(p, 0.8, 1.6))
      if (lk > 0) {
        c.strokeStyle = INK; c.lineWidth = 1.2
        c.beginPath(); c.moveTo(x0, lineY); c.lineTo(lerp(x0, startX, lk), lineY); c.stroke()
      }
      // 정적인 베지어 꼬리 → 출렁이는 꼬리
      const A = conTail(mx, by, rr), B = tailPoints(mx, by, rr, 1, time, 2.4, 0.25, 40)
      drawRope(c, A.map((q, i) => ({ x: lerp(q.x, B[i].x, k), y: lerp(q.y, B[i].y, k) })), time, rr * 0.15)
      const sq = 1 + 0.08 * Math.sin(Math.PI * seg(p, 1.2, 1.6))
      c.save(); c.translate(mx, by + rr * 0.91); c.scale(sq, 1 / sq); c.translate(-mx, -(by + rr * 0.91))
      fillMascot(c, mx, by, rr, { earWiggle: Math.sin(seg(p, 1.2, 1.6) * Math.PI * 2) * 0.4 })
      c.restore()
    }

    /* ─── 3. RUN ─── 바닥선을 그으며 화면을 가로질러 달림 */
    /* 달리며 지나간 자리에 남는 단어들 */
    const wordFont = () => Math.round(clamp(W * 0.0155, 13, 26))
    const drawWords = (c: CanvasRenderingContext2D, mx: number, alpha: number) => {
      if (!WORDS.length || alpha <= 0) return
      const { r, x0, endX } = track()
      const lineY = groundY()
      const fsz = wordFont()
      c.font = `400 ${fsz}px 'Zalando Sans', sans-serif`; setSpacing(c, -fsz * 0.03)
      c.textAlign = 'left'; c.textBaseline = 'alphabetic'
      const widths = WORDS.map(t => c.measureText(t).width)
      const a0 = x0 + r * 0.6, a1 = endX - r * 4.4
      const gap = Math.max(fsz, (a1 - a0 - widths.reduce((x, y) => x + y, 0)) / Math.max(1, WORDS.length - 1))
      let x = a0
      WORDS.forEach((t, i) => {
        const right = x + widths[i]
        const k = easeOut(clamp((mx - r * 1.3 - right) / (r * 1.6)))
        if (k > 0) {
          c.fillStyle = `rgba(0,0,0,${k * alpha})`
          c.fillText(t, x, lineY - fsz * 0.55 + (1 - k) * fsz * 0.6)
        }
        x = right + gap
      })
      setSpacing(c, 0)
    }

    /* ─── 3. RUN ─── 바닥선을 그으며 왼쪽 → 오른쪽, 지나간 자리에 단어가 남음 → 끝에서 멈춤 */
    const RUN_T = 3.4
    const run: SceneFn = (c, w, h, p, d, time) => {
      const { r, total, x0, startX, endX } = track()
      const lineY = groundY()
      const kr = ease(seg(p, 0, RUN_T))
      const mx = lerp(startX, endX, kr)
      const running = p > 0.05 && p < RUN_T
      const step = time * 16
      const hop = running ? Math.abs(Math.sin(step)) * r * 0.12 : 0
      const by = lineY - r * 0.91 - hop
      c.strokeStyle = INK; c.lineWidth = 1.2
      c.beginPath(); c.moveTo(x0, lineY); c.lineTo(clamp(mx, x0, x0 + total), lineY); c.stroke()
      drawWords(c, mx, 1)
      drawRope(c, tailPoints(mx, by, r, 1, time, running ? 2.8 : 2.4, running ? 0.3 : 0.18), time, r * 0.15)
      const blink = !running && Math.abs(p - (RUN_T + 0.9)) < 0.07 ? 0.12 : 1
      fillMascot(c, mx, by, r, {
        step: running ? step : 0, blink,
        earWiggle: running ? Math.sin(step * 0.5) * 0.3 : Math.sin(seg(p, RUN_T + 0.2, RUN_T + 0.7) * Math.PI * 3) * 0.3,
      })
    }

    /* ─── 4. NIBBLE ─── 치즈를 갉아먹고 쥐구멍으로 쏙 */
    const BITES = 7
    const nibble: SceneFn = (c, w, h, p, d, time) => {
      const R0 = R(), r = R0 * 0.62
      const lineY = groundY()
      const total = Math.min(w * 0.62, 900)
      const x0 = (w - total) / 2, x1 = x0 + total
      drawWords(c, W * 4, 1 - seg(p, 0, 0.6))
      // 바닥선 (RUN 에서 이어짐)
      c.strokeStyle = INK; c.lineWidth = 1.2
      c.beginPath(); c.moveTo(x0, lineY); c.lineTo(x1, lineY); c.stroke()

      // 쥐구멍 (오른쪽 끝)
      const hw = r * 1.7, hh = r * 1.9, hx = x1 - hw * 0.9
      c.fillStyle = INK
      c.beginPath(); c.moveTo(hx - hw / 2, lineY); c.lineTo(hx - hw / 2, lineY - hh + hw / 2)
      c.arc(hx, lineY - hh + hw / 2, hw / 2, Math.PI, 0); c.lineTo(hx + hw / 2, lineY); c.closePath(); c.fill()

      // 치즈 웨지 (가운데)
      const S = R0 * 1.45
      const chx = w / 2, chy = lineY
      const A = { x: chx - S, y: chy }, B = { x: chx + S * 0.8, y: chy }, Ct = { x: chx + S * 0.8, y: chy - S * 1.05 }
      const bitesDone = seg(p, 1.3, 4.3) * BITES
      const gulp = easeOut(seg(p, 4.3, 4.7))
      const cheesePath = () => { c.beginPath(); c.moveTo(A.x, A.y); c.lineTo(B.x, B.y); c.lineTo(Ct.x, Ct.y); c.closePath() }
      // 한 입씩: 쥐 코 높이에서 치즈 안쪽으로 파고듦
      const noseH = r * 0.71
      const xEdge = lerp(A.x, Ct.x, noseH / (A.y - Ct.y))
      const spacing = (B.x - xEdge) / (BITES - 0.3)
      const bitePt = (i: number) => ({ x: xEdge + spacing * (i + 0.2), y: chy - noseH })
      const br = Math.max(S * 0.2, spacing * 0.8)
      if (gulp < 1) {
        c.save()
        const sc = 1 - gulp
        c.translate(chx, chy); c.scale(sc, sc); c.translate(-chx, -chy)
        // 몸통 + 외곽선
        cheesePath(); c.fillStyle = '#fff'; c.fill()
        c.strokeStyle = INK; c.lineWidth = 1.4; c.stroke()
        // 구멍
        c.save(); cheesePath(); c.clip()
        c.lineWidth = 1
        for (const [u, v, hr] of [[0.55, 0.3, 0.1], [0.72, 0.62, 0.07], [0.35, 0.15, 0.06], [0.82, 0.25, 0.08]]) {
          c.beginPath(); c.arc(lerp(A.x, B.x, u), chy - v * S, hr * S, 0, Math.PI * 2); c.stroke()
        }
        c.restore()
        // 베어 문 자국: 흰색으로 지우고(바닥선 위쪽만), 치즈 안쪽 호만 테두리
        const n = Math.floor(bitesDone)
        c.save(); c.beginPath(); c.rect(0, 0, w, chy - 0.8); c.clip()
        c.fillStyle = '#fff'
        for (let i = 0; i < n; i++) { const q = bitePt(i); c.beginPath(); c.arc(q.x, q.y, br, 0, Math.PI * 2); c.fill() }
        c.restore()
        c.save(); cheesePath(); c.clip()
        c.lineWidth = 1.4
        for (let i = 0; i < n; i++) { const q = bitePt(i); c.beginPath(); c.arc(q.x, q.y, br, 0, Math.PI * 2); c.stroke() }
        c.restore()
        c.restore()
      }
      // 꿀꺽 링
      if (gulp > 0 && gulp < 1) {
        c.strokeStyle = `rgba(0,0,0,${0.5 * (1 - gulp)})`; c.lineWidth = 1
        c.beginPath(); c.arc(chx, chy - S * 0.4, S * (0.4 + gulp), 0, Math.PI * 2); c.stroke()
      }

      // 부스러기
      for (let i = 0; i < Math.floor(bitesDone); i++) {
        const bt = 1.3 + (i / BITES) * 3.0
        const age = p - bt
        if (age < 0 || age > 0.8) continue
        const q = bitePt(i)
        for (let k = 0; k < 6; k++) {
          const a = -Math.PI / 2 - 0.9 + (k / 5) * 1.8 + Math.sin(i * 7 + k) * 0.2
          const v = S * (0.9 + 0.5 * Math.sin(i * 3 + k * 5))
          const x = q.x + Math.cos(a) * v * age * 1.2 - S * 0.2 * age
          const y = q.y + Math.sin(a) * v * age * 1.2 + 2.4 * S * age * age
          c.fillStyle = `rgba(0,0,0,${1 - age / 0.8})`
          c.fillRect(x, y, 2.4, 2.4)
        }
      }

      // 쥐: 등장 → 한 입씩 (치즈 왼쪽에서 코를 갖다 댐) → 배부름 → 쥐구멍으로
      const enter = easeOut(seg(p, 0, 1.2))
      // 다음 한 입 위치로 부드럽게 전진
      const bf = clamp(bitesDone - 0.35, 0, BITES - 1)
      const bi = Math.floor(bf), bfr = ease(bf - bi)
      const bq = { x: lerp(bitePt(bi).x, bitePt(Math.min(BITES - 1, bi + 1)).x, bfr), y: bitePt(0).y }
      const biteX = bq.x - br * 0.7 - r * 1.55
      const exit = ease(seg(p, 5.0, 6.4))
      const full = 1 + 0.12 * easeOut(seg(p, 4.3, 4.8))
      let mx = lerp(x0 - r * 3, bitePt(0).x - br * 0.7 - r * 1.55, enter)
      if (p > 1.2) mx = biteX
      mx = lerp(mx, hx + r * 0.2, exit)
      const chew = p > 1.2 && p < 4.3 ? Math.max(0, Math.sin(((bitesDone % 1) * Math.PI))) : 0
      const moving = (p < 1.2) || (p > 5.0 && p < 6.4)
      const step = time * 16
      const rr = r * full
      const hop = moving ? Math.abs(Math.sin(step)) * rr * 0.12 : (p > 4.4 && p < 4.9 ? Math.abs(Math.sin((p - 4.4) * Math.PI * 4)) * rr * 0.25 : 0)
      const by = lineY - rr * 0.91 - hop
      // 쥐 높이: 치즈 빗변을 따라 살짝 위로 기울여 갉아먹음
      const lean = chew * 0.04
      // 구멍 안으로 들어가면 사라지도록 클립
      c.save()
      if (exit > 0) { c.beginPath(); c.rect(0, 0, hx - hw * 0.1, h); c.clip() }
      drawRope(c, tailPoints(mx, by, rr, 1, time, 2.4, moving ? 0.3 : 0.18), time, rr * 0.15)
      c.translate(mx, by); c.rotate(-lean); c.translate(-mx, -by)
      fillMascot(c, mx + chew * rr * 0.15, by, rr, {
        step: moving ? step : 0,
        earWiggle: chew * 0.5 * Math.sin(time * 30),
        whisker: 1 + chew * 0.2 * Math.sin(time * 40),
        blink: chew > 0.6 ? 0.2 : 1,
      })
      c.restore()

      c.font = MONO; setSpacing(c, 2); c.textAlign = 'center'; c.textBaseline = 'top'
      c.fillStyle = 'rgba(0,0,0,0.45)'
      const label = p < 4.3 ? `NIBBLE  ${String(Math.min(BITES, Math.floor(bitesDone))).padStart(2, '0')} / ${String(BITES).padStart(2, '0')}` : p < 5.0 ? 'GULP' : 'HOME'
      c.fillText(label, w / 2, lineY + 18)
    }

    const SCENES: { name: string; d: number; fn: SceneFn; fadeIn: boolean; fadeOut: boolean }[] = [
      { name: 'DRAW',   d: DRAW_END, fn: draw,   fadeIn: true,  fadeOut: false },
      { name: 'SHRINK', d: 1.6,      fn: shrink, fadeIn: false, fadeOut: false },
      { name: 'RUN',    d: 5.4,      fn: run,    fadeIn: false, fadeOut: false },
      { name: 'NIBBLE', d: 7.0, fn: nibble, fadeIn: false, fadeOut: true },
    ]
    const TOTAL = SCENES.reduce((a, s) => a + s.d, 0)
    const FADE = 0.35

    const hud = (c: CanvasRenderingContext2D, idx: number, time: number) => {
      c.globalAlpha = 1
      c.font = MONO; setSpacing(c, 1.5)
      c.textAlign = 'right'; c.textBaseline = 'top'
      const x = W - (W <= 768 ? 20 : 48)
      const ss = String(Math.floor(time)).padStart(2, '0')
      const ff = String(Math.floor((time % 1) * 30)).padStart(2, '0')
      c.fillStyle = 'rgba(0,0,0,0.55)'
      c.fillText(`JJI MO — MOTION STUDY ${String(index).padStart(2, '0')}`, x, 26)
      c.fillStyle = 'rgba(0,0,0,0.35)'
      c.fillText(`0${idx + 1} / 0${SCENES.length}  ${SCENES[idx].name}   00:${ss}:${ff}`, x, 42)
      c.fillStyle = 'rgba(0,0,0,0.1)'; c.fillRect(x - 180, 62, 180, 1)
      c.fillStyle = INK; c.fillRect(x - 180, 62, 180 * (time / TOTAL), 1)
    }

    const render = (time: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      ctx.setLineDash([])
      ctx.fillStyle = '#fff'
      ctx.fillRect(0, 0, W, H)
      let acc = 0, idx = 0
      for (; idx < SCENES.length - 1 && time >= acc + SCENES[idx].d; idx++) acc += SCENES[idx].d
      const sc = SCENES[idx]
      const p = time - acc
      const a = Math.min(sc.fadeIn ? clamp(p / FADE) : 1, sc.fadeOut ? clamp((sc.d - p) / FADE) : 1)
      ctx.save()
      ctx.globalAlpha = a
      sc.fn(ctx, W, H, p, sc.d, time)
      ctx.restore()
      if (showHud) hud(ctx, idx, time)
    }

    resize()
    let raf = 0, last = 0, time = 0
    // 첫 방문 시 LoadingScreen(2.5s)이 끝난 뒤 시작
    let seen = true
    try { seen = !!sessionStorage.getItem('jji_intro_seen') } catch {}
    let holdUntil = seen ? 0 : performance.now() + 2300

    const frame = (now: number) => {
      if (!activeRef.current) { raf = 0; return }
      if (now < holdUntil) { render(0); last = 0; raf = requestAnimationFrame(frame); return }
      holdUntil = 0
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
      last = now
      time = (time + dt) % TOTAL
      render(time)
      raf = requestAnimationFrame(frame)
    }
    const STATIC_T = DRAW_END - 0.3
    const kick = () => {
      if (reduced) { render(STATIC_T); return }
      if (raf) return
      last = 0
      raf = requestAnimationFrame(frame)
    }
    kickRef.current = kick

    const onResize = () => { resize(); if (!raf) render(reduced ? STATIC_T : time) }
    window.addEventListener('resize', onResize)
    document.fonts?.ready.then(() => { if (!raf) render(reduced ? STATIC_T : time) }).catch(() => {})

    kick()
    return () => {
      cancelAnimationFrame(raf); raf = 0
      window.removeEventListener('resize', onResize)
      kickRef.current = () => {}
    }
  }, [index, showHud])

  return <canvas ref={canvasRef} className="home-motion-canvas" aria-label="찌모 마크가 그려지고, 쥐가 달리며 Branding · UIUX Design · Web · Mobile · Development 를 남기는 모션" role="img" />
}
