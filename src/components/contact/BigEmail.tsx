'use client'

/* 큰 이메일 — 올리면 글자가 한 자씩 굴러 바뀌고, 누르면 복사 + 커서 옆에 Copied! */
import { useRef, useState } from 'react'

export default function BigEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false)
  const chip = useRef<HTMLSpanElement>(null)
  const timer = useRef(0)
  const move = (e: React.PointerEvent<HTMLAnchorElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    chip.current?.style.setProperty('--cx', `${e.clientX - r.left}px`)
    chip.current?.style.setProperty('--cy', `${e.clientY - r.top}px`)
  }
  const copy = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    try {
      await navigator.clipboard.writeText(email)
      e.preventDefault()
      setCopied(true)
      clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setCopied(false), 1500)
    } catch { /* 권한이 없으면 mailto */ }
  }
  return (
    <a href={`mailto:${email}`} className="ct2-mail" onClick={copy} onPointerMove={move} aria-label={`${email} 복사`}>
      <span className="ct2-mail-txt" aria-hidden="true">
        {[...email].map((ch, i) => (
          <span key={i} className="ct2-ch" style={{ transitionDelay: `${i * 0.025}s` }}>
            <span>{ch}</span><span>{ch}</span>
          </span>
        ))}
      </span>
      <span ref={chip} className={'ct2-chip' + (copied ? ' on' : '')} aria-live="polite">{copied ? 'Copied!' : 'Click to copy'}</span>
    </a>
  )
}
