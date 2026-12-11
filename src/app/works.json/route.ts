/*
  작업 목록 피드 — https://mo.jji.kr/works.json
  jji.kr 포트폴리오가 이 목록을 가져가서 표시 (클릭 시 mo 상세로 이동)
  형식: @jji/ui WorkFeed
*/
import type { WorkFeed } from '@jji/ui'
import { WORK_ITEMS } from '@/lib/data'

export const dynamic = 'force-static'

const SITE_URL = 'https://mo.jji.kr'
const abs = (p?: string) => (!p ? undefined : p.startsWith('http') ? p : `${SITE_URL}${p}`)

export function GET() {
  const feed: WorkFeed = {
    site: 'mo',
    siteUrl: SITE_URL,
    updatedAt: new Date().toISOString(),
    items: WORK_ITEMS.map(w => ({
      id: w.id,
      slug: w.slug,
      title: w.title,
      category: w.category,
      year: w.date?.slice(0, 4),
      client: w.client,
      summary: w.firstImpression || w.intro,
      thumbnail: abs(w.coverUrl),
      url: `${SITE_URL}/work/${w.slug}`,
    })),
  }
  return Response.json(feed, { headers: { 'Access-Control-Allow-Origin': '*' } })
}
