'use client'

/* 서울 현재 시각 (초 단위) */
import { useEffect, useState } from 'react'

const fmt = () => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(new Date())

export default function SeoulClock() {
  const [t, setT] = useState('--:--:--')
  useEffect(() => {
    const id = window.setInterval(() => setT(fmt()), 1000)
    const first = window.setTimeout(() => setT(fmt()), 0)
    return () => { clearInterval(id); clearTimeout(first) }
  }, [])
  return <span className="ct2-clock">{t}</span>
}
