'use client'

/*
  mo 목록 레이아웃 (Work / Blog 공용)
  — 왼쪽 세로 카테고리 + ⌘K 스포트라이트 검색 + 2열 그리드
  — 기존 mo /work 페이지 레이아웃을 그대로 분리한 컴포넌트
*/
import { useState, useEffect, useCallback, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'

export interface BrowserItem {
  slug: string
  title: string
  category: string
  thumbnail?: string
  meta?: string          // 카테고리 옆 보조 정보 (예: 날짜)
}

interface Props<C extends string> {
  categories: readonly C[]  // 첫 번째 = 전체
  items: BrowserItem[]
  basePath: string          // '/work' | '/blog'
  searchPlaceholder?: string
  emptyText?: string
  /** 'tiles' = 상단 1행 카테고리 + 꽉 찬 2열 타일 (Work) */
  variant?: 'default' | 'tiles'
}

export const SEARCH_ICON = (
  <svg width="18" height="18" viewBox="0 0 29 28" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g opacity="0.7">
      <rect x="16.3662" y="13.6699" width="16.4033" height="4.94253" rx="2.47127" transform="rotate(39.6266 16.3662 13.6699)" fill="#222222"/>
      <circle cx="13.2138" cy="13.2138" r="11.7138" fill="white" stroke="#222222" strokeWidth="3"/>
    </g>
  </svg>
)

/* ─── Spotlight ─────────────────────────────────── */
export function Spotlight({ open, onClose, query, setQuery, items, basePath, placeholder }: {
  open: boolean; onClose: () => void; query: string; setQuery: (q: string) => void
  items: BrowserItem[]; basePath: string; placeholder: string
}) {
  const router = useRouter()
  const q = query.toLowerCase()
  const results = items.filter(w => w.title.toLowerCase().includes(q) || w.category.toLowerCase().includes(q))

  useEffect(() => {
    const fn = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', fn)
    return () => window.removeEventListener('keydown', fn)
  }, [onClose])

  if (!open) return null

  return (
    <div className="spotlight-overlay" onClick={onClose}>
      <div className="spotlight-box" onClick={e => e.stopPropagation()}>
        <div className="spotlight-input-row">
          {SEARCH_ICON}
          <input
            autoFocus
            className="spotlight-input"
            placeholder={placeholder}
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>

        <div className="spotlight-results">
          {query === '' ? (
            <p className="spotlight-empty">검색어를 입력하세요</p>
          ) : results.length === 0 ? (
            <p className="spotlight-empty">결과가 없습니다</p>
          ) : results.map(item => (
            <button
              key={item.slug}
              className="spotlight-result-item"
              onClick={() => { router.push(`${basePath}/${item.slug}`); onClose() }}
            >
              <div className="spotlight-result-thumb" />
              <div>
                <p className="spotlight-result-title">{item.title}</p>
                <p className="spotlight-result-cat">{item.category}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ─── Main ──────────────────────────────────────── */
function BrowserContent<C extends string>({
  categories, items, basePath,
  searchPlaceholder = '검색...',
  emptyText = '항목이 없습니다',
  variant = 'default',
}: Props<C>) {
  const params  = useSearchParams()
  const router  = useRouter()
  const ALL     = categories[0]
  const isCat   = (v: string | null): v is C => !!v && (categories as readonly string[]).includes(v)
  const raw     = params.get('category')
  // 선택 카테고리는 URL(?category=)이 기준 — 헤더 등 외부 링크와도 자동 동기화
  const [picked, setPicked] = useState<C | null>(null)
  const cat: C = isCat(raw) ? raw : (picked ?? ALL)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query,      setQuery]      = useState('')

  const openSearch = useCallback(() => { setQuery(''); setSearchOpen(true) }, [])

  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); openSearch() }
    }
    window.addEventListener('keydown', fn)
    return () => window.removeEventListener('keydown', fn)
  }, [openSearch])

  const filtered = cat === ALL ? items : items.filter(w => w.category === cat)

  const handleCat = (c: C) => {
    setPicked(c)
    router.push(`${basePath}?category=${c}`, { scroll: false })
  }

  const spotlight = (
    <Spotlight
      open={searchOpen} onClose={() => setSearchOpen(false)}
      query={query} setQuery={setQuery}
      items={items} basePath={basePath} placeholder={searchPlaceholder}
    />
  )

  if (variant === 'tiles') {
    return (
      <div className="wt-root">
        {spotlight}
        {/* 카테고리 1행 + 오른쪽 검색 */}
        <div className="wt-bar">
          <nav className="wt-cats">
            {categories.map(c => (
              <button key={c} className={`wt-cat${c === cat ? ' active' : ''}`} onClick={() => handleCat(c)}>{c}</button>
            ))}
          </nav>
          <button className="wt-search" onClick={openSearch} title="⌘K" aria-label="Search">{SEARCH_ICON}</button>
        </div>

        {/* 2열 타일 */}
        <div className="wt-grid">
          {filtered.length === 0 ? (
            <p className="wt-empty">{emptyText}</p>
          ) : filtered.map((item, index) => (
            <Link
              key={`${cat}-${item.slug}`}
              href={`${basePath}/${item.slug}`}
              className="wt-tile work-item-anim"
              style={{ animationDelay: `${index * 0.06}s` }}
            >
              {item.thumbnail && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.thumbnail} alt={item.title} className="wt-img" />
              )}
              <div className="wt-text">
                <p className="wt-title">{item.title}</p>
                <p className="wt-cat-label">{item.category}</p>
              </div>
            </Link>
          ))}
        </div>
        <style>{`
          @keyframes fadeSlideUp {
            from { opacity: 0; transform: translateY(30px); }
            to   { opacity: 1; transform: translateY(0); }
          }
          .work-item-anim { opacity: 0; animation: fadeSlideUp 0.7s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        `}</style>
      </div>
    )
  }

  return (
    <div className="work-root">
      {spotlight}

      {/* Mobile category strip — vertical left aligned */}
      <div className="work-mob-cats">
        {categories.map(c => (
          <button key={c} className={`work-mob-cat${c === cat ? ' active' : ''}`} onClick={() => handleCat(c)}>{c}</button>
        ))}
        <button className="work-mob-cat" onClick={openSearch} style={{ marginTop: 4, display: 'flex', alignItems: 'center' }}>
          {SEARCH_ICON}
        </button>
      </div>

      {/* Sidebar */}
      <aside className="work-sidebar">
        {categories.map(c => (
          <button key={c} className={`work-cat-btn${c === cat ? ' active' : ''}`} onClick={() => handleCat(c)}>
            {c}
          </button>
        ))}
        <button className="work-search-btn" onClick={openSearch} title="⌘K">
          {SEARCH_ICON}
        </button>
      </aside>

      {/* Grid */}
      <div className="work-grid">
        {filtered.length === 0 ? (
          <p style={{ color: 'rgba(0,0,0,0.25)', fontSize: 13, letterSpacing: '-0.02em', gridColumn: '1/-1', textAlign: 'center', paddingTop: 80 }}>
            {emptyText}
          </p>
        ) : filtered.map((item, index) => (
          <Link
            /* 카테고리 전환 시 애니메이션 재실행을 위해 key에 cat 포함 */
            key={`${cat}-${item.slug}`}
            href={`${basePath}/${item.slug}`}
            className="work-item work-item-anim"
            style={{ animationDelay: `${index * 0.06}s` }}
          >
            <div className="work-thumb">
              {item.thumbnail
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={item.thumbnail} alt={item.title} className="work-thumb-inner" style={{ objectFit: 'cover' }} />
                : <div className="work-thumb-inner" />}
            </div>
            <div>
              <p className="work-title">{item.title}</p>
              <p className="work-cat-label">
                {item.category}{item.meta && <span style={{ marginLeft: 8, opacity: 0.7 }}>{item.meta}</span>}
              </p>
            </div>
          </Link>
        ))}
      </div>

      <style>{`
        @media (max-width: 768px) {
          .work-root    { flex-direction: row; padding-top: 80px; }
          .work-sidebar { display: none; }
          .work-mob-cats { display: flex !important; }
          .work-grid    { padding: 0 var(--px); flex: 1; }
        }
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(30px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .work-item-anim {
          opacity: 0;
          animation: fadeSlideUp 0.7s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `}</style>
    </div>
  )
}

export default function CategoryBrowser<C extends string>(props: Props<C>) {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', background: 'var(--bg)' }} />}>
      <BrowserContent {...props} />
    </Suspense>
  )
}
