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
  {
    id: 'ecommerce-platform',
    slug: 'ecommerce-platform',
    title: 'E-Commerce Platform',
    category: 'Web',
    firstImpression: '전환 중심의 사용자 흐름으로 설계한 이커머스 플랫폼',
    coverUrl: '/og/ecommerce-platform.jpg',
    client: '커머스코',
    date: '2024.01',
    type: 'Web / Development',
    intro: '최신 트렌드의 이커머스 플랫폼을 구축했습니다.',

  },
]
