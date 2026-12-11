'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'

const LoadingScreen = dynamic(() => import('@/components/LoadingScreen'), { ssr: false })
const CursorAnimation = dynamic(() => import('@/components/ui/CursorAnimation'), { ssr: false })

export default function GlobalClientEffects() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  return (
    <>
      <LoadingScreen />
      <CursorAnimation />
    </>
  )
}
