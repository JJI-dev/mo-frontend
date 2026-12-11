'use client'

/*
  Work 목록 — LATEST / GRID 토글 (하단 알약 버튼, ?view=grid)
  LATEST  화면 고정 + 스크롤 한 칸마다 다음 작품 (이미지 와이프, 연도·카테고리·클라이언트·분야·제목·번호 슬롯 롤).
          배경은 썸네일의 평균색을 아주 옅게 깐 단색. 오른쪽에는 찌모와 꼬리(꼬리 길이 = 진행도).
          왼쪽 끝 썸네일로 바로 이동.
  GRID    전체 프로젝트 수(Light) + 카테고리(옆에 개수) + 검색, 지그재그 배치, 제목 + 클라이언트·분야.
  이미지 위에서는 커서 옆에 'View Project' 라벨이 따라다님.
*/
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Spotlight, SEARCH_ICON } from '@/components/ui/CategoryBrowser'
import CursorLabel from '@/components/ui/CursorLabel'
import WorkTail from './WorkTail'
import Footer from '@/components/layout/Footer'

export interface WorkCard {
  slug: string
  title: string
  category: string
  date?: string          // '2026.03' 등
  cover?: string
  client?: string
  type?: string          // 'Brand Design / Visual Identity' 등
}

const yearOf = (d?: string) => {
  const m = d?.match(/(\d{4})/)
  return m ? m[1] : String(new Date().getFullYear())   // 2026 처럼 네 자리
}

/* 이미지가 없거나 깨지면 회색 면만 (로드된 뒤에만 보임) */
function Cover({ src, alt }: { src?: string; alt: string }) {
  if (!src) return null
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} className="wk-img"
      ref={el => { if (el && el.complete && el.naturalWidth) el.style.opacity = '1' }}
      onLoad={e => { e.currentTarget.style.opacity = '1' }} />
  )
}

/* 상세 페이지에서 돌아올 때 마지막 보기(LATEST/GRID) · 위치 기억 */
export const RETURN_KEY = 'jji_work_return'   // 마지막 목록 URL (/work?view=grid 등)
const IDX_KEY = 'jji_work_idx'                // LATEST 에서 보던 작품 번호
const SCROLL_KEY = 'jji_work_grid_y'          // GRID 스크롤 위치
export const RESTORE = 'jji_work_restore'     // 상세에 들어갔다 오면 '1'

/* ─── LATEST ─────────────────────────────────────── */
/* 화면은 고정, 스크롤 한 칸(100vh)마다 다음 작품.
   이미지는 아래에서 위로 닦이듯 바뀌고, 연도·카테고리·제목·번호는 슬롯처럼 굴러감. */
const TINTS = ['#ffffff', '#f4f2ee', '#eef1f2', '#f3eff0', '#f1f3ee']

/** 한 줄짜리 슬롯: 모든 값을 세로로 쌓고 idx 만큼 올림 */
function Roll({ items, idx, className }: { items: string[]; idx: number; className: string }) {
  return (
    <span className={'wl-roll ' + className}>
      <span className="wl-roll-in" style={{ transform: `translateY(${(-idx * 100) / Math.max(1, items.length)}%)` }}>
        {items.map((t, i) => <span key={i} className="wl-roll-i" aria-hidden={i !== idx}>{t}</span>)}
      </span>
    </span>
  )
}

/** 썸네일 평균색 → 흰색과 섞어 아주 옅은 배경색으로 */
function tintOf(src: string) {
  return new Promise<string | null>(res => {
    const im = new Image()
    im.onload = () => {
      try {
        const c = document.createElement('canvas'); c.width = c.height = 8
        const g = c.getContext('2d'); if (!g) return res(null)
        g.drawImage(im, 0, 0, 8, 8)
        const d = g.getImageData(0, 0, 8, 8).data
        let r = 0, gg = 0, b = 0
        for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2] }
        const n = d.length / 4, mix = (v: number) => Math.round(255 - (255 - v / n) * 0.16)
        res(`rgb(${mix(r)}, ${mix(gg)}, ${mix(b)})`)
      } catch { res(null) }
    }
    im.onerror = () => res(null)
    im.src = src
  })
}

function Latest({ items }: { items: WorkCard[] }) {
  const [idx, setIdx] = useState(0)
  const [tints, setTints] = useState<Record<number, string>>({})
  const rootRef = useRef<HTMLDivElement>(null)
  const progRef = useRef(0)
  const n = items.length

  useEffect(() => {
    let alive = true
    items.forEach((it, i) => {
      if (it.cover) tintOf(it.cover).then(c => { if (alive && c) setTints(t => ({ ...t, [i]: c })) })
    })
    return () => { alive = false }
  }, [items])

  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const el = rootRef.current
      if (!el) return
      const top = el.getBoundingClientRect().top
      setIdx(Math.max(0, Math.min(n - 1, Math.round(-top / window.innerHeight))))
      // 꼬리 길이 = 진행도 (연속값)
      progRef.current = n > 1 ? Math.max(0, Math.min(1, -top / ((n - 1) * window.innerHeight))) : 1
    }
    const req = () => { if (!raf) raf = requestAnimationFrame(update) }
    req()
    window.addEventListener('scroll', req, { passive: true })
    window.addEventListener('resize', req)
    document.documentElement.classList.add('wl-snap')
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', req); window.removeEventListener('resize', req)
      document.documentElement.classList.remove('wl-snap')
    }
  }, [n])

  const go = (i: number) => {
    const el = rootRef.current
    if (el) window.scrollTo({ top: el.offsetTop + i * window.innerHeight, behavior: 'smooth' })
  }

  // 상세에서 돌아오면 보던 작품으로
  useEffect(() => {
    let saved = 0
    try {
      if (sessionStorage.getItem(RESTORE) !== '1') return
      sessionStorage.removeItem(RESTORE)
      saved = Number(sessionStorage.getItem(IDX_KEY) || 0)
    } catch { return }
    const el = rootRef.current
    if (el && saved > 0) requestAnimationFrame(() => window.scrollTo({ top: el.offsetTop + saved * window.innerHeight, behavior: 'instant' }))
  }, [])
  useEffect(() => { try { sessionStorage.setItem(IDX_KEY, String(idx)) } catch {} }, [idx])

  if (!n) return <p className="wk-empty">프로젝트가 없습니다</p>
  const pad = (i: number) => String(i + 1).padStart(2, '0')

  return (
    <div ref={rootRef} className="wl-root" style={{ height: `${n * 100}vh` }}>
      {items.map((it, i) => <span key={it.slug} className="wl-snap-pt" style={{ top: `${i * 100}vh` }} aria-hidden="true" />)}
      <div className="wl-stage" style={{ background: tints[idx] ?? TINTS[idx % TINTS.length] }}>
        <div className="wl-frame">
          {items.map((it, i) => (
            <Link key={it.slug} href={`/work/${it.slug}`} tabIndex={i === idx ? 0 : -1} aria-hidden={i !== idx} data-cursor="View Project"
              className={'wl-slide' + (i < idx ? ' past' : i === idx ? ' on' : '')} style={{ zIndex: i }}>
              <Cover src={it.cover} alt={it.title} />
            </Link>
          ))}
        </div>

        <div className="wl-side">
          <Roll className="wl-year" items={items.map(it => yearOf(it.date))} idx={idx} />
          <Roll className="wl-cat" items={items.map(it => it.category)} idx={idx} />
          <dl className="wl-info">
            <div><dt>Client</dt><dd><Roll className="wl-info-v" items={items.map(it => it.client ?? '—')} idx={idx} /></dd></div>
            <div><dt>Type</dt><dd><Roll className="wl-info-v" items={items.map(it => it.type ?? it.category)} idx={idx} /></dd></div>
          </dl>
        </div>
        <Roll className="wl-title" items={items.map(it => it.title)} idx={idx} />
        <p className="wl-count"><Roll className="wl-count-n" items={items.map((_, i) => pad(i))} idx={idx} /> / {pad(n - 1)}</p>

        <WorkTail progress={progRef} label={`${pad(idx)} / ${pad(n - 1)}`} />

        <nav className="wl-thumbs" aria-label="작품 목록">
          {items.map((it, i) => (
            <button key={it.slug} className={'wl-thumb' + (i === idx ? ' on' : '')} onClick={() => go(i)} aria-label={it.title}>
              <Cover src={it.cover} alt="" />
            </button>
          ))}
        </nav>
      </div>
    </div>
  )
}

/* ─── GRID ───────────────────────────────────────── */
/* 지그재그 배치: x = 왼쪽 여백(%), up = 앞 카드 옆으로 끌어올리는 정도 (1 = 앞 카드와 같은 높이에서 시작) */
const STAGGER = [
  { x: 0, up: 0 }, { x: 62, up: 0.62 }, { x: 24, up: 0 },
  { x: 60, up: 0 }, { x: 4, up: 0.6 }, { x: 36, up: 0 },
]

function Grid({ items, cats, cat, setCat, openSearch }: {
  items: WorkCard[]; cats: readonly string[]; cat: string; setCat: (c: string) => void; openSearch: () => void
}) {
  const ALL = cats[0]
  useEffect(() => {
    try {
      if (sessionStorage.getItem(RESTORE) === '1') {
        sessionStorage.removeItem(RESTORE)
        const y = Number(sessionStorage.getItem(SCROLL_KEY) || 0)
        if (y) requestAnimationFrame(() => window.scrollTo({ top: y, behavior: 'instant' }))
      }
    } catch {}
    let t = 0
    const save = () => { clearTimeout(t); t = window.setTimeout(() => { try { sessionStorage.setItem(SCROLL_KEY, String(window.scrollY)) } catch {} }, 120) }
    window.addEventListener('scroll', save, { passive: true })
    return () => { window.removeEventListener('scroll', save); clearTimeout(t) }
  }, [])
  const count = (c: string) => (c === ALL ? items.length : items.filter(i => i.category === c).length)
  const list = cat === ALL ? items : items.filter(i => i.category === cat)

  return (
    <div className="wg-root">
      <header className="wg-head">
        <p className="wg-year" aria-label={`프로젝트 ${list.length}개`}>{String(list.length).padStart(2, '0')}</p>
        <nav className="wg-cats" aria-label="카테고리">
          {cats.map(c => (
            <button key={c} className={'wg-cat' + (c === cat ? ' on' : '')} onClick={() => setCat(c)}>
              {c}<sup>{count(c)}</sup>
            </button>
          ))}
        </nav>
        <button className="wg-search" onClick={openSearch} title="⌘K" aria-label="검색">{SEARCH_ICON}</button>
      </header>

      <div className="wg-list">
        {list.length === 0 && <p className="wk-empty">프로젝트가 없습니다</p>}
        {list.map((it, i) => {
          const s = STAGGER[i % STAGGER.length]
          return (
            <Link key={`${cat}-${it.slug}`} href={`/work/${it.slug}`} className="wg-item" data-cursor="View Project"
              style={{ ['--x' as string]: `${s.x}%`, ['--up' as string]: i === 0 ? 0 : s.up, animationDelay: `${i * 0.06}s` }}>
              <div className="wg-thumb"><Cover src={it.cover} alt={it.title} /></div>
              <p className="wg-title">{it.title}</p>
              <p className="wg-meta">{[it.client, it.type ?? it.category, yearOf(it.date)].filter(Boolean).join('  ·  ')}</p>
            </Link>
          )
        })}
      </div>
      <div className="wg-foot"><Footer /></div>
    </div>
  )
}

/* ─── Main ───────────────────────────────────────── */
function Browser({ items, categories }: { items: WorkCard[]; categories: readonly string[] }) {
  const params = useSearchParams()
  const router = useRouter()
  const view = params.get('view') === 'grid' ? 'grid' : 'latest'
  const raw = params.get('category')
  const cat = raw && categories.includes(raw) ? raw : categories[0]
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const openSearch = useCallback(() => { setQuery(''); setSearchOpen(true) }, [])

  // 마지막 목록 URL 기억 (상세의 ← Work 가 여기로 돌아옴)
  useEffect(() => {
    try { sessionStorage.setItem(RETURN_KEY, window.location.pathname + window.location.search) } catch {}
  }, [view, cat])

  // Work 에서는 Top 버튼 숨김
  useEffect(() => {
    document.documentElement.classList.add('page-work')
    return () => document.documentElement.classList.remove('page-work')
  }, [])

  useEffect(() => {
    const fn = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); openSearch() } }
    window.addEventListener('keydown', fn)
    return () => window.removeEventListener('keydown', fn)
  }, [openSearch])

  const push = (v: string, c = cat) => {
    const q = new URLSearchParams()
    if (v === 'grid') q.set('view', 'grid')
    if (c !== categories[0]) q.set('category', c)
    router.push(`/work${q.size ? '?' + q : ''}`, { scroll: false })
  }
  const setView = (v: 'latest' | 'grid') => {
    try { sessionStorage.removeItem(IDX_KEY); sessionStorage.removeItem(SCROLL_KEY) } catch {}
    push(v); window.scrollTo({ top: 0 })
  }

  const sorted = useMemo(() => [...items].sort((a, b) => (b.date ?? '').localeCompare(a.date ?? '')), [items])

  return (
    <>
      <Spotlight open={searchOpen} onClose={() => setSearchOpen(false)} query={query} setQuery={setQuery}
        items={items.map(i => ({ slug: i.slug, title: i.title, category: i.category }))} basePath="/work" placeholder="프로젝트 검색..." />
      {view === 'latest'
        ? <Latest items={sorted} />
        : <Grid items={sorted} cats={categories} cat={cat} setCat={c => push('grid', c)} openSearch={openSearch} />}
      <CursorLabel />
      <div className="wk-pill" role="tablist" aria-label="보기 방식">
        <button role="tab" aria-selected={view === 'latest'} className={view === 'latest' ? 'on' : ''} onClick={() => setView('latest')}>LATEST</button>
        <i aria-hidden="true" />
        <button role="tab" aria-selected={view === 'grid'} className={view === 'grid' ? 'on' : ''} onClick={() => setView('grid')}>GRID</button>
      </div>
    </>
  )
}

export default function WorkBrowser(props: { items: WorkCard[]; categories: readonly string[] }) {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh' }} />}>
      <Browser {...props} />
    </Suspense>
  )
}
