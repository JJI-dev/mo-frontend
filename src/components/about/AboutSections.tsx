'use client'

/*
  About 하단 — 스크롤에 맞춰 줄 단위로 드러나고, 지금 읽는 줄만 진해지는 흐름
  00 Intro         — JJI MO / Plan + Design + Dev (줄이 아래에서 올라오며 등장)
  01 Manifesto     — 오렌지. 세 문장이 화면 가운데를 지날 때 하나씩 또렷해짐
  02 What we do    — 한 줄 문장 + 작은 손그림 아이콘. 지금 줄만 검정, 나머지는 회색. 왼쪽 아이콘이 따라 바뀜
  03 How we work   — 화면 고정, 스크롤하면 Plan → Design → Dev 로 진행 (찌모가 트랙을 달림)
  04 CTA           — 검정 바탕 흐르는 글자 + 마우스를 따라오는 Project Request 버튼
*/
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { P as LOGO } from '@/components/home/DoodleMotion'
import { CopyEmail } from '@jji/ui'

/* ─── 손그림 아이콘 (24 × 24, 선) ───────────────── */
type Icon = 'nib' | 'cursor' | 'bolt' | 'phone' | 'cheese'
const ICONS: Record<Icon, ReactNode> = {
  nib: <><path d="M12 3l5 6-5 12-5-12z" /><circle cx="12" cy="11" r="1.6" /><path d="M12 3v6.4" /></>,
  cursor: <path d="M5 3l14 8.2-6.2 1.4 3.6 6.6-2.4 1.3-3.6-6.6L5 18z" />,
  bolt: <path d="M13.5 2.5L5 13.5h6l-1.5 8 8.5-11h-6z" />,
  phone: <><rect x="6.5" y="2.5" width="11" height="19" rx="2.6" /><path d="M10.5 18.5h3" /></>,
  cheese: <><path d="M3 17.5l17-8.5v8.5z" /><path d="M3 17.5V20h17v-2.5" /><circle cx="14" cy="14.6" r="1.2" /><circle cx="9" cy="16" r=".8" /></>,
}
const Ico = ({ k, cls = 'ab-ic' }: { k: Icon; cls?: string }) => (
  <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[k]}</svg>
)

const SERVICES: { k: Icon; name: string; before: string; after: string }[] = [
  { k: 'nib', name: 'Branding', before: '이름부터 색까지,', after: '한 번 보면 기억나는 얼굴을 만들어요' },
  { k: 'cursor', name: 'UIUX Design', before: '쓰는 사람 손에', after: '착 붙을 때까지 고치고 또 고쳐요' },
  { k: 'bolt', name: 'Web', before: '빨리 뜨고', after: '오래 버티는 사이트를 짓습니다' },
  { k: 'phone', name: 'Mobile', before: '주머니 속에서도', after: '자꾸 열어보고 싶게' },
  { k: 'cheese', name: 'Development', before: '안 보이는 구석까지', after: '쥐처럼 꼼꼼히 챙겨요' },
]

const MANIFESTO = [
  ['여러 경험을 모아 다양한 결과물을', '꺼내옵니다.'],
  ['감성을 더한 작품,', '현실성이 없는 부분은 과감히 빼기'],
  ['끊임없이 생각하며', '모두가 만족할 수 있도록'],
]

const PROCESS = [
  { step: 'Plan', ko: '기획', keys: ['Research', 'Interview', 'IA', 'Userflow', 'Spec'] },
  { step: 'Design', ko: '디자인', keys: ['Concept', 'Wireframe', 'Prototype', 'Design System', 'Motion'] },
  { step: 'Dev', ko: '개발', keys: ['Frontend', 'Backend', 'QA', 'Deploy', 'Care'] },
]

/** 화면에 들어오면 true (한 번만) */
function useInView<T extends HTMLElement>(threshold = 0.3) {
  const ref = useRef<T>(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect() } }, { threshold })
    io.observe(el)
    return () => io.disconnect()
  }, [threshold])
  return [ref, on] as const
}

/** 줄 단위 마스크 리빌 — 각 줄이 아래에서 올라옴 */
function Lines({ lines, as: Tag = 'p', className = '', delay = 0 }: { lines: ReactNode[]; as?: 'p' | 'h2' | 'h3'; className?: string; delay?: number }) {
  const [ref, on] = useInView<HTMLDivElement>(0.4)
  return (
    <div ref={ref} className={'rv' + (on ? ' in' : '')}>
      <Tag className={className}>
        {lines.map((l, i) => (
          <span key={i} className="rv-l"><span className="rv-i" style={{ transitionDelay: `${delay + i * 0.09}s` }}>{l}</span></span>
        ))}
      </Tag>
    </div>
  )
}

function Statement({ lines, i }: { lines: string[]; i: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [lit, setLit] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setLit(e.isIntersecting), { rootMargin: '-38% 0px -38% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={ref} className={'ab-st' + (lit ? ' lit' : '')}>
      <span className="ab-idx">({String(i + 1).padStart(2, '0')})</span>
      <p>{lines.map((l, k) => <span key={k}>{l}</span>)}</p>
    </div>
  )
}

/* What we do — 화면 가운데에 가장 가까운 줄이 활성 */
function Services() {
  const rows = useRef<(HTMLLIElement | null)[]>([])
  const [act, setAct] = useState(0)
  useEffect(() => {
    let raf = 0
    const upd = () => {
      raf = 0
      const mid = window.innerHeight * 0.5
      let best = 0, bd = Infinity
      rows.current.forEach((el, i) => {
        if (!el) return
        const r = el.getBoundingClientRect()
        const d = Math.abs(r.top + r.height / 2 - mid)
        if (d < bd) { bd = d; best = i }
      })
      setAct(best)
    }
    const req = () => { if (!raf) raf = requestAnimationFrame(upd) }
    req()
    window.addEventListener('scroll', req, { passive: true })
    window.addEventListener('resize', req)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', req); window.removeEventListener('resize', req) }
  }, [])

  return (
    <section className="ab-svc" aria-label="What we do">
      <header className="ab-head">
        <Lines lines={[<>What we do <span key="n" className="ab-dim">({String(SERVICES.length).padStart(2, '0')})</span></>]} className="ab-label" />
      </header>
      <div className="ab-svc-body">
        <div className="ab-svc-badge" aria-hidden="true">
          {SERVICES.map((s, i) => (
            <span key={s.k} className={'ab-svc-badge-i' + (i === act ? ' on' : '')}><Ico k={s.k} cls="ab-svc-badge-ic" /></span>
          ))}
        </div>
        <ol className="ab-svc-list">
          {SERVICES.map((s, i) => (
            <li key={s.name} ref={el => { rows.current[i] = el }} className={'ab-svc-row' + (i === act ? ' on' : '')}>
              <b>{s.name}</b> {s.before} <Ico k={s.k} /> {s.after}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* How we work — 화면 고정, 스크롤하면 Plan → Design → Dev 로 진행. 찌모가 트랙을 따라 달림 */
function Process() {
  const ref = useRef<HTMLElement>(null)
  const [p, setP] = useState(0)
  useEffect(() => {
    let raf = 0
    const upd = () => {
      raf = 0
      const el = ref.current
      if (!el) return
      const r = el.getBoundingClientRect()
      setP(Math.min(1, Math.max(0, -r.top / (el.offsetHeight - window.innerHeight))))
    }
    const req = () => { if (!raf) raf = requestAnimationFrame(upd) }
    req()
    window.addEventListener('scroll', req, { passive: true })
    window.addEventListener('resize', req)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', req); window.removeEventListener('resize', req) }
  }, [])
  const act = Math.min(PROCESS.length - 1, Math.floor(p * PROCESS.length * 0.999))
  const run = 1 / 6 + p * (4 / 6)

  return (
    <section ref={ref} className="ab-how" aria-label="How we work">
      <div className="ab-how-stage">
        <header className="ab-head">
          <p className="ab-label">How we work</p>
          <p className="ab-idx">{String(act + 1).padStart(2, '0')} / {String(PROCESS.length).padStart(2, '0')}</p>
        </header>

        <h2 className="ab-how-words">
          {PROCESS.map((s, i) => (
            <span key={s.step} className="ab-how-wrap">
              {i > 0 && <span className="ab-how-plus" style={{ transform: `rotate(${p * 360}deg)` }} aria-hidden="true">+</span>}
              <span className={'ab-how-w' + (i === act ? ' on' : i < act ? ' done' : '')}>{s.step}</span>
            </span>
          ))}
        </h2>

        <div className="ab-how-track" aria-hidden="true">
          <span className="ab-how-fill" style={{ width: `${run * 100}%` }} />
          {PROCESS.map((_, i) => (
            <span key={i} className={'ab-how-node' + (i <= act ? ' on' : '')} style={{ left: `${((i * 2 + 1) / 6) * 100}%` }} />
          ))}
          <svg className="ab-how-runner" viewBox="0 0 107 67" style={{ left: `${run * 100}%` }}>
            <g fill="none" stroke="#111" strokeWidth="5" strokeLinecap="round">
              {(['body', 'earL', 'earLin', 'brow', 'earR', 'tail'] as const).map(k => <path key={k} d={LOGO[k]} />)}
            </g>
          </svg>
        </div>

        <div className="ab-how-cols">
          {PROCESS.map((s, i) => (
            <div key={s.step} className={'ab-how-col' + (i <= act ? ' on' : '') + (i === act ? ' cur' : '')}>
              <p className="ab-how-ko">{s.ko}</p>
              <ul>{s.keys.map((k, j) => <li key={k} style={{ transitionDelay: `${j * 0.06}s` }}>{k}</li>)}</ul>
            </div>
          ))}
        </div>

        <p className="ab-motto"><span>( + )</span> 더할 건 더하고 <span>( − )</span> 뺄 건 과감히 빼기</p>
      </div>
    </section>
  )
}

/* Start a project — 검정 바탕에 흐르는 글자 + 마우스를 따라오는 버튼 */
function Cta() {
  const btn = useRef<HTMLAnchorElement>(null)
  const move = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - r.left - r.width / 2) * 0.22, y = (e.clientY - r.top - r.height / 2) * 0.22
    btn.current?.style.setProperty('--mx', `${x}px`); btn.current?.style.setProperty('--my', `${y}px`)
  }
  const leave = () => { btn.current?.style.setProperty('--mx', '0px'); btn.current?.style.setProperty('--my', '0px') }
  const row = (k: string) => (
    <div className="ab-marq-in">
      {[0, 1].map(n => (
        <span key={k + n} className="ab-marq-g" aria-hidden={n === 1}>
          <span>Project Request</span><i>✳</i><span className="o">Plan + Design + Dev</span><i>✳</i>
        </span>
      ))}
    </div>
  )
  return (
    <section className="ab-cta2" onPointerMove={move} onPointerLeave={leave} aria-label="Start a project">
      <p className="ab-label">Start a project</p>
      <div className="ab-marq">{row('a')}</div>
      <div className="ab-marq rev">{row('b')}</div>
      <a ref={btn} href="https://req.jji.kr" target="_blank" rel="noopener noreferrer" className="ab-cta-btn">
        <span>Project<br />Request</span>
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 18L18 6M18 6H8M18 6v10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </a>
      <CopyEmail email="mo@jji.kr" className="ab-cta-mail" tip="above" />
    </section>
  )
}

export default function AboutSections() {
  return (
    <>
      <section className="ab-intro" aria-label="Intro">
        <Lines as="h2" className="ab-intro-t" lines={['JJI MO', <span key="s" className="ab-dim">Plan + Design + Dev</span>]} />
        <Lines className="ab-intro-p" delay={0.25} lines={[
          'mo.jji.kr은 웹, 모바일, 디자인 전반에 걸쳐',
          '디지털 경험을 구축하는 크리에이티브 스튜디오입니다.',
        ]} />
      </section>

      <section className="ab-mani" aria-label="Manifesto">
        <p className="ab-label">Manifesto</p>
        {MANIFESTO.map((l, i) => <Statement key={i} lines={l} i={i} />)}
      </section>

      <Services />

      <Process />
      <Cta />
    </>
  )
}
