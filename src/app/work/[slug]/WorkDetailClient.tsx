'use client'

import Link from 'next/link'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { RETURN_KEY, RESTORE } from '@/components/work/WorkBrowser'
import { type WorkItem } from '@/lib/data'
import Footer from '@/components/layout/Footer'
import { RevealScope } from '@jji/ui'

// ✨ children 추가
export default function WorkDetailClient({ 
  item, 
  children 
}: { 
  item: WorkItem, 
  children: React.ReactNode 
}) {
  const metaRows = [
    { label: 'CLIENT',   value: item.client   },
    { label: 'CATEGORY', value: item.category },
    { label: 'DATE',     value: item.date     },
    { label: 'TYPE',     value: item.type     },
  ].filter(r => r.value)

  // 목록으로 돌아가면 마지막 보기(LATEST/GRID)와 위치를 되살림
  const router = useRouter()
  useEffect(() => { try { sessionStorage.setItem(RESTORE, '1') } catch {} }, [])
  const back = (e: React.MouseEvent) => {
    e.preventDefault()
    let url = '/work'
    try { url = sessionStorage.getItem(RETURN_KEY) || '/work' } catch {}
    router.push(url)
  }

  return (
    <>
      {/* 스크롤 등장 애니메이션 — @jji/ui 공통 (ne·career 상세와 동일한 움직임) */}
      <RevealScope className="detail-root page-enter">
        <div style={{ padding: '0 var(--px)' }}>
          <Link href="/work" className="detail-back" onClick={back}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M13 7H1M1 7L7 1M1 7L7 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Work
          </Link>
          
          <h1 className="detail-title">{item.title}</h1>
          
          <div className="detail-hero" data-reveal="image">
            {/* 여기에 프로젝트 대표 이미지를 넣으세요 */}
          </div>

          <div className="detail-meta" data-reveal>
            {metaRows.map(r => (
              <div key={r.label} className="detail-meta-item">
                <span className="detail-meta-label">{r.label}</span>
                <span className="detail-meta-val">{r.value}</span>
              </div>
            ))}
          </div>
          
          {item.intro && <p className="detail-intro">{item.intro}</p>}
        </div>

        {/* ✨ iframe 대신 직접 children 렌더링! */}
        <article className="work-content" style={{ padding: '60px var(--px)', color: '#000' }}>
          {children}
        </article>
      </RevealScope>
      <Footer />
    </>
  )
}