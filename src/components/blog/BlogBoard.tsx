'use client'

/*
  Blog 목록 — 찌모 마크 + 카테고리(Light, 글 수) + 검색
  글 하나 = 썸네일 2장(넓은 것 + 좁은 것) + 제목.
  에디토리얼 레이아웃: 최신 글은 큰 이미지(왼쪽) + 카테고리·날짜·큰 제목·요약·Read(오른쪽),
  나머지는 Archive 3열 그리드(이미지 + 번호·카테고리·날짜 + 제목). 썸네일은 글당 1장.
  마크는 쥐 발자국이 하나씩 찍히는 모션.
*/
import { Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Spotlight, SEARCH_ICON } from '@/components/ui/CategoryBrowser'
import CursorLabel from '@/components/ui/CursorLabel'
import { posts, formatDate } from '@/app/blog/data/blog-content'

const CATEGORIES = ['All', 'Article', 'Study', 'Video', 'Design', 'Ai'] as const

/* 쥐 발자국이 하나씩 콕콕 찍히며 걸어갔다가 사라지는 마크 — "기록(발자국)을 남기는 곳" (7s 루프) */
const PAWS = Array.from({ length: 6 }, (_, i) => {
  const t = i / 5
  const x = 18 + t * 166
  const side = i % 2 ? 1 : -1                       // 왼발 · 오른발 번갈아
  const y = 60 - Math.sin(t * Math.PI) * 14 + side * 15
  const dir = -Math.cos(t * Math.PI) * 18           // 진행 방향으로 살짝 기울임
  return { x, y, rot: 90 + dir + side * 10 }
})
function PawMark() {
  return (
    <svg className="bb-mark" viewBox="0 0 200 110" aria-hidden="true">
      {PAWS.map((p, i) => (
        <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${p.rot}) scale(1.45)`}>
          <g className="bb-paw" style={{ animationDelay: `${i * 0.4}s` }}>
            <ellipse cx="0" cy="3" rx="6.2" ry="5.2" />
            <ellipse cx="-7.6" cy="-4.6" rx="2.3" ry="2.9" transform="rotate(-25 -7.6 -4.6)" />
            <ellipse cx="-2.7" cy="-8.4" rx="2.3" ry="3" />
            <ellipse cx="2.7" cy="-8.4" rx="2.3" ry="3" />
            <ellipse cx="7.6" cy="-4.6" rx="2.3" ry="2.9" transform="rotate(25 7.6 -4.6)" />
          </g>
        </g>
      ))}
    </svg>
  )
}

function Thumb({ src, cls, color }: { src?: string; cls: string; color?: string }) {
  return (
    <div className={'bb-th ' + cls} style={!src && color ? { background: color } : undefined}>
      {src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="wk-img"
          ref={el => { if (el && el.complete && el.naturalWidth) el.style.opacity = '1' }}
          onLoad={e => { e.currentTarget.style.opacity = '1' }} />
      )}
    </div>
  )
}

function Board() {
  const params = useSearchParams()
  const router = useRouter()
  const raw = params.get('category')
  const cat = (CATEGORIES as readonly string[]).includes(raw ?? '') ? raw! : 'All'
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const openSearch = useCallback(() => { setQuery(''); setSearchOpen(true) }, [])
  useEffect(() => {
    const fn = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); openSearch() } }
    window.addEventListener('keydown', fn)
    return () => window.removeEventListener('keydown', fn)
  }, [openSearch])

  const list = cat === 'All' ? posts : posts.filter(p => p.category === cat)

  // 최신순 — 첫 글은 크게(피처드), 나머지는 2열
  const sorted = useMemo(() => [...list].sort((a, b) => b.date.localeCompare(a.date)), [list])
  const [feat, ...rest] = sorted

  const go = (c: string) => router.push(c === 'All' ? '/blog' : `/blog?category=${c}`, { scroll: false })

  return (
    <div className="bb-root">
      <Spotlight open={searchOpen} onClose={() => setSearchOpen(false)} query={query} setQuery={setQuery}
        items={posts.map(p => ({ slug: p.slug, title: p.title, category: p.category }))} basePath="/blog" placeholder="글 검색..." />
      <CursorLabel />
      <header className="bb-head">
        <PawMark />
        <nav className="wg-cats" aria-label="카테고리">
          {CATEGORIES.map(c => (
            <button key={c} className={'wg-cat' + (c === cat ? ' on' : '')} onClick={() => go(c)}>
              {c}<sup>{c === 'All' ? posts.length : posts.filter(p => p.category === c).length}</sup>
            </button>
          ))}
        </nav>
        <button className="wg-search" onClick={openSearch} title="⌘K" aria-label="검색">{SEARCH_ICON}</button>
      </header>

      {list.length === 0 && <p className="wk-empty">해당 카테고리의 글이 없습니다</p>}
      {feat && (
        <Link href={`/blog/${feat.slug}`} className="bb-feat" data-cursor="Read">
          <Thumb src={feat.thumbnail} cls="bb-feat-img" color={feat.color} />
          <div className="bb-feat-meta">
            <p className="bb-meta"><span>Latest</span>{feat.category}  ·  {formatDate(feat.date)}</p>
            <h2 className="bb-feat-title">{feat.title}</h2>
            {feat.excerpt && <p className="bb-excerpt">{feat.excerpt}</p>}
            <span className="bb-read">Read article <i aria-hidden="true">→</i></span>
          </div>
        </Link>
      )}

      {rest.length > 0 && (
        <div className="bb-grid-head">
          <p className="bb-meta"><span>Archive</span>({String(rest.length).padStart(2, '0')})</p>
        </div>
      )}
      <div className="bb-grid">
        {rest.map((post, i) => (
          <Link key={post.slug} href={`/blog/${post.slug}`} data-cursor="Read" className="bb-card" style={{ animationDelay: `${i * 0.06}s` }}>
            <Thumb src={post.thumbnail} cls="bb-card-img" color={post.color} />
            <p className="bb-meta"><span>({String(i + 2).padStart(2, '0')})</span>{post.category}  ·  {formatDate(post.date)}</p>
            <p className="bb-title">{post.title}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}

export default function BlogBoard() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh' }} />}>
      <Board />
    </Suspense>
  )
}
