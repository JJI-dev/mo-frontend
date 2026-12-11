'use client'

/*
  Blog 목록 — mo 자체 Work 페이지 레이아웃(CategoryBrowser) 사용
  상세(/blog/[slug])는 @jji/ui PostDetail (ne Blog와 동일)
*/
import CategoryBrowser from '@/components/ui/CategoryBrowser'
import { posts, formatDate } from '@/app/blog/data/blog-content'

const CATEGORIES = ['All', 'Article', 'Study', 'Video', 'Design', 'Ai'] as const

export default function BlogList() {
  return (
    <CategoryBrowser
      categories={CATEGORIES}
      items={posts.map(p => ({
        slug: p.slug,
        title: p.title,
        category: p.category,
        thumbnail: p.thumbnail,
        meta: formatDate(p.date),
      }))}
      basePath="/blog"
      searchPlaceholder="글 검색..."
      emptyText="해당 카테고리의 글이 없습니다"
    />
  )
}
