import fs from 'fs/promises'
import path from 'path'
import Link from 'next/link'
import matter from 'gray-matter'
import { MDXRemote } from 'next-mdx-remote/rsc'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PostDetail } from '@jji/ui'
import Footer from '@/components/layout/Footer'
import { posts, getPostBySlug, getAllPostSlugs } from '../data/blog-content'

type Params = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return getAllPostSlugs()
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const post = getPostBySlug(slug)
  if (!post) return { title: 'Blog Not Found | JJI-MO' }
  const description = post.excerpt?.trim() || post.title
  return {
    title: `${post.title} | JJI-MO`,
    description,
    openGraph: { title: post.title, description, type: 'article', images: post.thumbnail ? [{ url: post.thumbnail }] : undefined },
  }
}

export default async function BlogDetailPage({ params }: Params) {
  const { slug } = await params
  const post = getPostBySlug(slug)
  if (!post) notFound()

  let content = ''
  try {
    const file = await fs.readFile(path.join(process.cwd(), 'content/blog', `${post.slug}.mdx`), 'utf8')
    content = matter(file).content
  } catch {
    // 파일 없음 → 안내 화면
  }

  if (!content) {
    return (
      <>
        <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '70vh', textAlign: 'center', padding: '0 var(--px)' }}>
          <h2 style={{ fontSize: '24px', fontWeight: 800, letterSpacing: '-0.04em', marginBottom: '12px' }}>앗! 아직 파일이 없어요.</h2>
          <p style={{ color: 'var(--fg-muted)', fontSize: '15px', lineHeight: 1.6, marginBottom: '32px' }}>
            열심히 작성 중이거나 경로가 잘못된 것 같아요.<br />
            <code style={{ fontSize: '12px', background: 'var(--surface)', padding: '4px 8px', borderRadius: '6px', marginTop: '12px', display: 'inline-block' }}>
              content/blog/{post.slug}.mdx
            </code>
          </p>
          <Link href="/blog" style={{ display: 'inline-block', padding: '12px 24px', background: 'var(--fg)', color: 'var(--bg)', borderRadius: '100px', fontSize: '14px', fontWeight: 600 }}>
            목록으로 돌아가기
          </Link>
        </div>
        <Footer />
      </>
    )
  }

  return (
    <>
      {/* 공통 상세 컴포넌트 (@jji/ui) — ne Blog, space Log/Life와 동일 */}
      <PostDetail
        post={post}
        posts={posts}
        basePath="/blog"
        hero="cover"
        showDate={false}
        labels={{ toc: '목차' }}
        hideHeaderOnScroll={false}
        backLink={{ href: '/blog', label: '← 목록으로' }}
      >
        <MDXRemote source={content} />
      </PostDetail>
      <Footer />
    </>
  )
}
