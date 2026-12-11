export type WorkCategory = 'All' | 'Web' | 'Mobile' | 'Admin' | 'Design'

export interface WorkItem {
  id: string
  slug: string
  title: string
  category: Exclude<WorkCategory, 'All'>
  firstImpression?: string
  coverUrl?: string
  client?: string
  date?: string
  type?: string
  intro?: string
  htmlContent?: string
}

// ⚠️ 레이아웃 확인용 더미 프로젝트 1개 — 실제 작업이 생기면 교체하세요.
export const WORK_ITEMS: WorkItem[] = [
  {
    id: 'brand-identity-studio',
    slug: 'brand-identity-studio',
    title: 'Brand Identity Studio',
    category: 'Design',
    firstImpression: '브랜드 경험을 선명하게 구축한 아이덴티티 프로젝트',
    coverUrl: '/og/brand-identity-studio.jpg',
    client: '브랜드스튜디오',
    date: '2024.03',
    type: 'Brand Design / Visual Identity',
    intro: '브랜드의 정체성을 재정의하는 프로젝트입니다.',
  },
]
