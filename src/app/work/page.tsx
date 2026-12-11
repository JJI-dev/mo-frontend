import { WORK_ITEMS, type WorkCategory } from '@/lib/data'
import WorkBrowser from '@/components/work/WorkBrowser'

const CATS: WorkCategory[] = ['All', 'Web', 'Mobile', 'Design', 'Admin']

export default function WorkPage() {
  return (
    <>
      <WorkBrowser
        categories={CATS}
        items={WORK_ITEMS.map(w => ({ slug: w.slug, title: w.title, category: w.category, date: w.date, cover: w.coverUrl, client: w.client, type: w.type }))}
      />
    </>
  )
}
