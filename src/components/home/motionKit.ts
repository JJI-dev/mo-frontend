/*
  메인 모션 공용 키트 — 이징 / 찌모 쥐(옆모습 · 둥근 귀 · 수염 · 꼬인 꼬리) / 커서 도형
*/
export type Pt = { x: number; y: number }

export const INK = '#000'
export const MONO = '500 10px ui-monospace, Menlo, monospace'

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 4)
export const backOut = (t: number) => { const k = 1.7; return 1 + (k + 1) * Math.pow(t - 1, 3) + k * Math.pow(t - 1, 2) }
export const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a))
export const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }

export function setSpacing(c: CanvasRenderingContext2D, px: number) {
  ;(c as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${px}px`
}

export function fontFamily() {
  if (typeof window === 'undefined') return 'sans-serif'
  const v = getComputedStyle(document.documentElement).getPropertyValue('--font-en').trim()
  return v || "'Paperlogy', 'Poppins', sans-serif"
}

export const quadAt = (a: Pt, c: Pt, b: Pt, u: number): Pt => ({
  x: (1 - u) * (1 - u) * a.x + 2 * (1 - u) * u * c.x + u * u * b.x,
  y: (1 - u) * (1 - u) * a.y + 2 * (1 - u) * u * c.y + u * u * b.y,
})
export const cubicAt = (T: Pt[], u: number): Pt => {
  const a = 1 - u
  return {
    x: a * a * a * T[0].x + 3 * a * a * u * T[1].x + 3 * a * u * u * T[2].x + u * u * u * T[3].x,
    y: a * a * a * T[0].y + 3 * a * a * u * T[1].y + 3 * a * u * u * T[2].y + u * u * u * T[3].y,
  }
}

/* ─── 찌모 쥐 (옆모습) ───────────────────────────── */
/*
  원점 = 몸통 중심, 오른쪽을 바라봄. 단위 R
  세로 범위 ≈ -1.53R(귀 끝) ~ +0.91R(발바닥), 가로 ≈ -1.25R ~ +1.55R(코)
*/
/** 귀 꼭짓점 (축 기준, R 단위): 밑동 뒤 · 밑동 앞 · 끝 앞 · 끝 뒤 */
const EAR = [[-0.12, 0.12], [0.22, 0.12], [-0.06, -0.95], [-0.86, -0.58]]
const S = (R: number, a: number[][]) => a.map(([x, y]) => ({ x: x * R, y: y * R }))
export function mouseGeom(R: number) {
  return {
    body: [
      S(R, [[1.55, 0.2], [1.2, -0.2], [0.6, -0.75], [-0.1, -0.75]]),      // 코 → 이마/등
      S(R, [[-0.1, -0.75], [-0.9, -0.75], [-1.25, -0.2], [-1.2, 0.35]]),  // 등 → 엉덩이
      S(R, [[-1.2, 0.35], [-1.15, 0.7], [-0.8, 0.78], [-0.4, 0.78]]),     // 엉덩이 → 배
      S(R, [[-0.4, 0.78], [0.0, 0.78], [0.4, 0.78], [0.75, 0.74]]),       // 배
      S(R, [[0.75, 0.74], [1.1, 0.7], [1.4, 0.5], [1.55, 0.2]]),          // 턱 → 코
    ],
    // 귀 — 로고처럼 머리에서 퍼지며 끝이 반듯하게 잘린 사다리꼴. (x, y) = 머리에 붙는 축
    ear: { x: 0.4 * R, y: -0.55 * R, pts: S(R, EAR) },
    eye: { x: 0.98 * R, y: -0.12 * R, r: 0.075 * R },
    nose: { x: 1.5 * R, y: 0.18 * R },
    feet: S(R, [[-0.55, 0.84], [0.55, 0.84]]),
    tailRoot: { x: -1.15 * R, y: 0.45 * R },
    tail: S(R, [[-1.15, 0.45], [-2.1, 0.75], [-2.2, -0.25], [-2.95, 0.05]]),
  }
}
/** 원점 대비 시각 중심 (R 단위) */
export const MOUSE_CENTER = { x: 0.15, y: -0.15 }

function bodyPath(c: CanvasRenderingContext2D, segs: Pt[][]) {
  c.beginPath()
  c.moveTo(segs[0][0].x, segs[0][0].y)
  for (const s of segs) c.bezierCurveTo(s[1].x, s[1].y, s[2].x, s[2].y, s[3].x, s[3].y)
  c.closePath()
}

/** 모서리를 살짝 둥글린 귀 사다리꼴 경로 */
export function earPath(c: CanvasRenderingContext2D, P: Pt[], rad: number) {
  const n = P.length
  const mid = (a: Pt, b: Pt) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })
  const m0 = mid(P[n - 1], P[0])
  c.beginPath(); c.moveTo(m0.x, m0.y)
  for (let i = 0; i < n; i++) c.arcTo(P[i].x, P[i].y, P[(i + 1) % n].x, P[(i + 1) % n].y, rad)
  c.closePath()
}

/** 쥐 채우기. (cx, cy) = 몸통 중심. facing -1 이면 왼쪽을 봄 */
export function fillMascot(
  c: CanvasRenderingContext2D, cx: number, cy: number, R: number,
  o: { facing?: number; eye?: number; blink?: number; earWiggle?: number; ear?: number; step?: number; whisker?: number } = {},
) {
  const { facing = 1, eye = 1, blink = 1, earWiggle = 0, ear = 1, step = 0, whisker = 1 } = o
  const G = mouseGeom(R)
  c.save()
  c.translate(cx, cy)
  c.scale(facing, 1)
  c.fillStyle = INK
  // 발
  G.feet.forEach((f, i) => {
    const off = Math.sin(step + i * Math.PI) * R * 0.14
    c.beginPath(); c.ellipse(f.x + off, f.y, R * 0.2, R * 0.075, 0, 0, Math.PI * 2); c.fill()
  })
  bodyPath(c, G.body); c.fill()
  // 귀 (몸 위에, 흰 테두리로 분리)
  if (ear > 0) {
    c.save()
    c.translate(G.ear.x, G.ear.y)
    c.rotate(earWiggle * 0.35)
    c.scale(ear, ear)
    earPath(c, G.ear.pts, R * 0.07)
    c.fillStyle = INK; c.fill()
    c.lineWidth = Math.max(1.2, R * 0.05); c.strokeStyle = '#fff'; c.stroke()
    // 안쪽 귀 — 같은 모양을 줄여서 끝 쪽으로
    const inner = G.ear.pts.map(q => ({ x: q.x * 0.55 - R * 0.18, y: q.y * 0.6 - R * 0.25 }))
    earPath(c, inner, R * 0.04)
    c.lineWidth = Math.max(0.8, R * 0.025); c.stroke()
    c.restore()
  }
  // 눈
  if (eye > 0) {
    c.fillStyle = '#fff'
    c.beginPath(); c.ellipse(G.eye.x, G.eye.y, G.eye.r * eye, G.eye.r * eye * blink, 0, 0, Math.PI * 2); c.fill()
  }
  // 수염
  if (whisker > 0) {
    c.strokeStyle = `rgba(0,0,0,${whisker})`; c.lineWidth = Math.max(0.7, R * 0.025); c.lineCap = 'round'
    c.beginPath()
    for (const [dx, dy] of [[0.55, -0.16], [0.6, 0.02], [0.5, 0.2]]) {
      c.moveTo(G.nose.x - R * 0.05, G.nose.y - R * 0.02)
      c.lineTo(G.nose.x + dx * R * whisker, G.nose.y + dy * R * whisker)
    }
    c.stroke()
  }
  c.restore()
}

/** 꼬인 로프(두 가닥 교차) — 폴리라인 points 를 따라 */
export function drawRope(c: CanvasRenderingContext2D, pts: Pt[], t: number, thick: number) {
  c.lineCap = 'round'
  const n = pts.length
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[i], p1 = pts[i + 1]
    const dx = p1.x - p0.x, dy = p1.y - p0.y
    const d = Math.hypot(dx, dy) || 1
    const nx = -dy / d, ny = dx / d
    const f = i / (n - 1)
    const th = lerp(thick, thick * 0.25, f)
    const ph0 = i * 0.7 - t * 5, ph1 = (i + 1) * 0.7 - t * 5
    const o0 = Math.sin(ph0) * th * 0.5, o1 = Math.sin(ph1) * th * 0.5
    const lw = lerp(thick * 0.55, thick * 0.2, f)
    const strand = (sgn: number, alpha: number) => {
      c.strokeStyle = `rgba(0,0,0,${alpha})`
      c.lineWidth = Math.max(0.6, lw)
      c.beginPath()
      c.moveTo(p0.x + nx * o0 * sgn, p0.y + ny * o0 * sgn)
      c.lineTo(p1.x + nx * o1 * sgn, p1.y + ny * o1 * sgn)
      c.stroke()
    }
    if (Math.cos(ph0) > 0) { strand(-1, 0.35); strand(1, 1) } else { strand(1, 0.35); strand(-1, 1) }
  }
}

/** 꼬리 밑동 (facing 반영) */
export const tailRoot = (cx: number, cy: number, R: number, facing = 1): Pt =>
  ({ x: cx - facing * R * 1.15, y: cy + R * 0.45 })

/** 꼬리 폴리라인 — 밑동에서 뒤쪽으로 출렁이는 곡선 */
export function tailPoints(cx: number, cy: number, R: number, facing: number, t: number, len = 2.4, wave = 0.3, n = 26): Pt[] {
  const root = tailRoot(cx, cy, R, facing)
  const pts: Pt[] = []
  for (let i = 0; i <= n; i++) {
    const u = i / n
    pts.push({
      x: root.x - facing * u * R * len,
      y: root.y + Math.sin(u * 6 - t * 8) * R * wave * u + u * R * 0.15 - Math.sin(u * Math.PI) * R * 0.35,
    })
  }
  return pts
}

/* ─── 커서 (화살표 포인터) ───────────────────────── */
/** 팁이 (0,0) 인 표준 화살표 포인터 폴리곤 (높이 ≈ 20 * s) */
export const ARROW: Pt[] = [
  { x: 0, y: 0 }, { x: 0, y: 17 }, { x: 4.2, y: 13.2 }, { x: 7.2, y: 19.6 },
  { x: 9.8, y: 18.5 }, { x: 6.9, y: 12.2 }, { x: 12.4, y: 12.2 },
]
export function drawArrow(c: CanvasRenderingContext2D, x: number, y: number, s: number, rot = 0, fill = INK) {
  c.save()
  c.translate(x, y); c.rotate(rot); c.scale(s, s)
  c.beginPath()
  ARROW.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)))
  c.closePath()
  c.fillStyle = fill; c.fill()
  c.lineWidth = 1 / s; c.strokeStyle = fill === INK ? '#fff' : INK; c.stroke()
  c.restore()
}

/** 폴리라인을 호 길이 기준으로 n 개 점으로 재샘플 (closed) */
export function resample(pts: Pt[], n: number): Pt[] {
  const P = [...pts, pts[0]]
  const lens = [0]
  for (let i = 1; i < P.length; i++) lens.push(lens[i - 1] + Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y))
  const total = lens[lens.length - 1]
  const out: Pt[] = []
  let j = 1
  for (let k = 0; k < n; k++) {
    const L = (k / n) * total
    while (j < lens.length - 1 && lens[j] < L) j++
    const u = (L - lens[j - 1]) / (lens[j] - lens[j - 1] || 1)
    out.push({ x: lerp(P[j - 1].x, P[j].x, u), y: lerp(P[j - 1].y, P[j].y, u) })
  }
  return out
}
const area = (pts: Pt[]) => pts.reduce((a, p, i) => { const q = pts[(i + 1) % pts.length]; return a + p.x * q.y - q.x * p.y }, 0)
export const orient = (pts: Pt[]) => (area(pts) < 0 ? [...pts].reverse() : pts)

/** 쥐 몸통 외곽선 폴리곤 (원점 = 몸통 중심, 귀 제외) */
export function mascotOutline(R: number): Pt[] {
  const pts: Pt[] = []
  for (const sg of mouseGeom(R).body) for (let i = 0; i < 30; i++) pts.push(cubicAt(sg, i / 30))
  return pts
}
