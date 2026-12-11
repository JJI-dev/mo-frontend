'use client'

import Footer from '@/components/layout/Footer'
import AboutMotion from '@/components/home/AboutMotion'
import AboutSections from '@/components/about/AboutSections'

export default function AboutPage() {
  return (
    <>
      <section className="ab-hero" aria-label="About JJI MO">
        <AboutMotion />
      </section>
      <AboutSections />
      <Footer />
    </>
  )
}
