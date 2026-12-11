'use client'

/*
  메인 1-3 — 단어로 만든 찌모 (JJI MO 타이포 쥐)
  기획·디자인·개발·운영·협업 용어로 쥐 실루엣을 채움.
  클릭 대신 자동으로: 일정 간격마다 카테고리가 바뀌며(왼쪽 목록 굵게) 단어가 다시 섞이고 스크램블됨.
  목록에 마우스를 올리면 해당 카테고리로 고정(자동 전환 일시정지).
*/
import { useEffect, useRef, useState } from 'react'

const WORDS = {
  plan: 'IA Flowchart Storyboard Spec Requirement Userflow Scenario Research Interview Benchmark Insight Hypothesis WBS MVP Positioning Concept Journey Policy Architecture Thinking Planning QA'.split(' '),
  design: 'UIUX Figma Wireframe Prototype Grid Typography Color Icon Branding BI Layout Component Token Persona Mockup Kerning Pixel Vector Motion Guideline Publishing Design System'.split(' '),
  dev: 'API DB Server Deploy Build Commit Merge Branch Git bug Debug Frontend Backend React Expo cloud Docker Query Cache Hotfix Refactor Staging Endpoint JSON SDK CI/CD Lambda null Hello_world Web Mobile Auth Log'.split(' '),
  pm: 'Roadmap Backlog Sprint Scope KPI OKR MAU DAU Retention Stakeholder Priority PRD Release Metric Funnel Churn Kanban Agile Scrum Standup Retro Velocity Milestone Risk Launching Jira Epic Story Ticket Alignment'.split(' '),
  agency: 'Client Brief Pitch Proposal Quote Estimate Contract Deadline Kickoff Feedback Revision Handoff Invoice SOW Retainer Deliverable Meeting Report Outsourcing Offshore Vendor Approval'.split(' '),
}
type Cat = keyof typeof WORDS
const CATS: { k: Cat; label: string }[] = [
  { k: 'plan', label: '기획' }, { k: 'design', label: '디자인' }, { k: 'dev', label: '개발' },
  { k: 'pm', label: '운영' }, { k: 'agency', label: '협업' },
]
const KEYS = CATS.map(c => c.k)
const FILL = '..::/+*-=~<>#;'.split('')
const INTERVAL = 3400

const shuffle = <T,>(a: T[]) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]] } return a }
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/* 쥐 실루엣: 1000 x 660, 왼쪽을 보고 앉은 모습 (검정 = 단어, 빨강 = 회색 필러) */
function drawMouse(g: CanvasRenderingContext2D) {
  const K = '#000', R = '#f00'
  g.lineCap = 'round'
  const E = (x: number, y: number, rx: number, ry: number, col = K, rot = 0) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); g.fill() }
  const L = (pts: number[][], w: number, col = K) => {
    g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(pts[0][0], pts[0][1])
    for (const q of pts.slice(1)) {
      if (q.length === 6) g.bezierCurveTo(q[0], q[1], q[2], q[3], q[4], q[5]); else g.lineTo(q[0], q[1])
    }
    g.stroke()
  }
  const cut = (f: () => void) => { g.globalCompositeOperation = 'destination-out'; f(); g.globalCompositeOperation = 'source-over' }
  L([[790, 520], [990, 590, 1010, 330, 905, 300], [845, 285, 830, 350, 872, 368]], 30)
  E(575, 410, 245, 192); E(400, 598, 80, 30); E(668, 602, 92, 30)
  const P = (pts: number[][], col: string, ring = 0) => {
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(q => g.lineTo(q[0], q[1])); g.closePath(); g.lineJoin = 'round'
    if (ring) { g.strokeStyle = col; g.lineWidth = ring; g.stroke() } else { g.fillStyle = col; g.fill(); g.strokeStyle = col; g.lineWidth = 18; g.stroke() }
  }
  const earL = [[205, 250], [95, 118], [262, 92], [305, 215]], earR = [[335, 210], [440, 70], [560, 128], [440, 245]]
  ;[earL, earR].forEach(e => { P(e, R, 40); P(e, K) })
  P([[200, 205], [150, 135], [240, 122], [268, 200]], R)
  P([[370, 195], [438, 115], [500, 140], [430, 210]], R)
  E(300, 332, 180, 150, R, -0.15)
  E(300, 332, 166, 136, K, -0.15)
  g.fillStyle = K; g.beginPath(); g.moveTo(190, 262); g.lineTo(70, 366); g.lineTo(212, 416); g.closePath(); g.fill()
  E(76, 364, 28, 26, R)
  L([[455, 250], [500, 360, 470, 450, 380, 505]], 14, R)
  E(312, 505, 52, 36); E(312, 505, 52, 36, R); E(312, 505, 40, 26)
  cut(() => E(212, 305, 22, 22))
  ;[[150, 372, 18, 328], [150, 382, 6, 388], [150, 392, 24, 446]].forEach(([a, b, c, d]) => L([[a, b], [c, d]], 9, R))
}

export default function TypoMouse() {
  const rootRef = useRef<HTMLElement>(null)
  const figRef = useRef<HTMLDivElement>(null)
  const preRef = useRef<HTMLPreElement>(null)
  const [counts, setCounts] = useState<Record<Cat, number>>({ plan: 0, design: 0, dev: 0, pm: 0, agency: 0 })
  const [active, setActive] = useState<Cat>('pm')
  const hoverRef = useRef<Cat | null>(null)
  const [hover, setHover] = useState<Cat | null>(null)
  const renderRef = useRef<() => void>(() => {})

  useEffect(() => {
    const fig = figRef.current, pre = preRef.current
    if (!fig || !pre) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let scrRaf = 0

    let queues = {} as Record<Cat, string[]>, rr: Cat[] = [], rri = 0
    const nextWord = (maxLen: number) => {
      for (let t = 0; t < KEYS.length * 2; t++) {
        const c = rr[rri++ % rr.length]
        if (!queues[c].length) queues[c] = shuffle(WORDS[c])
        const q = queues[c], k = q.findIndex(w => w.length <= maxLen)
        if (k >= 0) return { w: q.splice(k, 1)[0], c }
      }
      return null
    }

    const scramble = () => {
      if (reduced) return
      cancelAnimationFrame(scrRaf)
      const els = [...pre.querySelectorAll<HTMLElement>('.tm-w')], finals = els.map(e => e.textContent || ''), start = performance.now()
      const delays = els.map(() => Math.random() * 700)
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#/*+=<>'
      const tick = (now: number) => {
        let live = false
        els.forEach((e, i) => {
          const t = now - start - delays[i]
          if (t >= 300) { if (e.textContent !== finals[i]) e.textContent = finals[i]; return }
          live = true
          const keep = Math.max(0, Math.floor(finals[i].length * Math.max(0, t) / 300))
          let s = finals[i].slice(0, keep)
          for (let k = keep; k < finals[i].length; k++) s += chars[(Math.random() * chars.length) | 0]
          e.textContent = s
        })
        if (live) scrRaf = requestAnimationFrame(tick)
      }
      scrRaf = requestAnimationFrame(tick)
    }

    const render = () => {
      queues = {} as Record<Cat, string[]>
      KEYS.forEach(c => (queues[c] = shuffle(WORDS[c])))
      rr = shuffle(KEYS); rri = 0
      const box = fig.getBoundingClientRect()
      const availW = Math.max(280, box.width * (window.innerWidth <= 768 ? 1 : 0.86)), availH = Math.max(220, window.innerHeight * 0.52)
      const probe = document.createElement('span'); probe.textContent = 'M'.repeat(50); pre.style.fontSize = '10px'; pre.appendChild(probe)
      const cw10 = probe.getBoundingClientRect().width / 50; pre.removeChild(probe)
      const ratio = 660 / 1000, lh = 1.18
      const cols = Math.min(200, Math.floor(availW / (cw10 * 0.62)))
      let fs = availW / ((cols * cw10) / 10)
      const rowsFor = (f: number) => Math.ceil((cols * ((cw10 * f) / 10) * ratio) / (f * lh))
      if (rowsFor(fs) * fs * lh > availH) fs = Math.max(5.5, availH / (rowsFor(fs) * lh))
      fs = Math.min(fs, 13)
      pre.style.fontSize = fs + 'px'
      const cw = (cw10 * fs) / 10, ch = fs * lh, rows = rowsFor(fs)
      const Wpx = cols * cw, Hpx = rows * ch, s = Wpx / 1000
      const cv = document.createElement('canvas'); cv.width = Math.ceil(Wpx); cv.height = Math.ceil(Hpx)
      const g = cv.getContext('2d'); if (!g) return
      g.scale(s, s); drawMouse(g)
      const data = g.getImageData(0, 0, cv.width, cv.height).data
      const kind = (c: number, r: number) => {
        const x = Math.min(cv.width - 1, ((c + 0.5) * cw) | 0), y = Math.min(cv.height - 1, ((r + 0.5) * ch) | 0), i = (y * cv.width + x) * 4
        return data[i + 3] < 128 ? 0 : data[i] > 128 ? 2 : 1
      }
      const cnt = { plan: 0, design: 0, dev: 0, pm: 0, agency: 0 } as Record<Cat, number>
      let html = ''
      for (let r = 0; r < rows; r++) {
        let line = '', c = 0
        while (c < cols) {
          const k = kind(c, r)
          if (!k) { line += ' '; c++; continue }
          let n = 0; while (c + n < cols && kind(c + n, r) === k) n++
          let rem = n
          if (k === 2) { let f = ''; while (rem-- > 0) f += FILL[(Math.random() * FILL.length) | 0]; line += `<span class="tm-f">${esc(f)}</span>`; c += n; continue }
          while (rem > 0) {
            const pick = rem >= 2 ? nextWord(rem) : null
            if (pick) {
              line += `<span class="tm-w tm-${pick.c}">${esc(pick.w)}</span>`; cnt[pick.c]++
              rem -= pick.w.length
              if (rem > 0) { line += Math.random() < 0.35 ? ' ' : `<span class="tm-f">${esc(FILL[(Math.random() * FILL.length) | 0])}</span>`; rem-- }
            } else {
              let f = ''; while (rem > 0) { f += FILL[(Math.random() * FILL.length) | 0]; rem-- }
              line += `<span class="tm-f">${esc(f)}</span>`
            }
          }
          c += n
        }
        html += `<span class="tm-r">${line.replace(/\s+$/, '')}</span>`
      }
      pre.innerHTML = html
      setCounts(cnt)
      scramble()
    }
    renderRef.current = render

    // 자동 전환 — 화면에 보일 때만
    let visible = false, timer = 0
    const step = () => {
      if (!hoverRef.current) {
        setActive(a => KEYS[(KEYS.indexOf(a) + 1) % KEYS.length])
        render()
      }
    }
    const start = () => { if (!timer && !reduced) timer = window.setInterval(step, INTERVAL) }
    const stop = () => { clearInterval(timer); timer = 0 }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) { start(); rootRef.current?.classList.add('in') } else stop()
    }, { threshold: 0.15 })
    if (rootRef.current) io.observe(rootRef.current)

    let tm = 0
    const ro = new ResizeObserver(() => { clearTimeout(tm); tm = window.setTimeout(render, 120) })
    ;(document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { render(); ro.observe(fig) })
    return () => { stop(); io.disconnect(); ro.disconnect(); clearTimeout(tm); cancelAnimationFrame(scrRaf) }
  }, [])

  const focus = hover ?? active
  const enter = (k: Cat) => { hoverRef.current = k; setHover(k) }
  const leave = () => { hoverRef.current = null; setHover(null) }

  return (
    <section ref={rootRef} className="tm-root" data-focus={focus} aria-label="쥐 몸은 총 5가지로 이뤄져 있다">
      <nav className="tm-list" aria-label="카테고리">
        {CATS.map(c => (
          <button key={c.k} className={'tm-cat' + (focus === c.k ? ' on' : '')}
            onMouseEnter={() => enter(c.k)} onMouseLeave={leave} onFocus={() => enter(c.k)} onBlur={leave}
            onClick={() => { setActive(c.k); renderRef.current() }}>
            {c.label}<small>{counts[c.k] || ''}</small>
          </button>
        ))}
      </nav>

      <div className="tm-copy">
        <p>발톱을 버린다면 쥐가 발톱을 먹을지도 몰라요!<br />사람돼서 일하겠습니다!</p>
        <p>일 하는 건 못 참쥐<br />소통하쥐</p>
      </div>

      <div className="tm-fig" ref={figRef}>
        <pre ref={preRef} className="tm-pre" aria-label="업무 용어로 채운 쥐 모양 타이포그래피" />
        <span className="tm-whisper">쥐도 새도<br />모르게</span>
      </div>

      <p className="tm-vert">쥐 몸은 총 <b>5</b>가지로 이뤄져있다.</p>

      <div className="tm-title">
        <span className="tm-year">© 2026 ~ 2027</span>
        <h2>mouse(rat)<br /><span>body</span></h2>
      </div>
    </section>
  )
}
