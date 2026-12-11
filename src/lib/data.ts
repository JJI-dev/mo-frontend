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

export const WORK_ITEMS: WorkItem[] = []
