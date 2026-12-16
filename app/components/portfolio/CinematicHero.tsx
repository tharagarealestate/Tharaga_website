'use client'

import { useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { Grain, EASE } from './primitives'
import { Button } from '@/components/brand/Button'
import { HeroDroneMotion } from './HeroDroneMotion'
import { CATEGORY_LABELS, MANDATES, PORTFOLIO_ACRES, type MandateCategory } from '@/lib/mandates'

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=2400&q=80'

const REGIONS = ['Chennai', 'Courtalam', 'Thoothukudi', 'Virudhunagar', 'Karur', 'Vellore', 'Tiruchirappalli', 'Ottapidaram', 'East Coast Road', 'GST Road']

const ORDER: MandateCategory[] = ['land', 'energy', 'quarry', 'commercial', 'residence']

export function CinematicHero({ onListProperty }: { onListProperty: () => void }) {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const imgY = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '14%'])
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0.15])

  const counts = ORDER.map(c => ({ key: c, label: CATEGORY_LABELS[c], n: MANDATES.filter(m => m.category === c).length })).filter(c => c.n)

  return (
    <>
      <section ref={ref} className="relative isolate flex min-h-[100svh] w-full flex-col overflow-hidden bg-[#0E1729] text-[#F7F3EC]">
        {/* Photograph: revealed from a navy field, gently drifting on scroll */}
        <motion.div
          style={{ y: imgY }}
          initial={{ scale: 1.12 }}
          animate={{ scale: 1.04 }}
          transition={{ duration: 2.2, ease: EASE }}
          className="absolute inset-0 -z-10 will-change-transform"
        >
          <Image
            src={HERO_IMAGE}
            alt="Farmland stretching to the horizon at first light"
            fill
            priority
            sizes="100vw"
            className="object-cover object-[62%_center] tharaga-grade"
          />
          {/* Drone-style parallax over the same photograph */}
          <HeroDroneMotion focusX={0.62} focusY={0.5} />
        </motion.div>

        {/* Legibility: a deep wash on the text side and at the base; the light stays on the right */}
        {/* The original sunrise grade: light through the middle of the frame, deep at top and base */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#0E1729]/70 via-[#0E1729]/20 to-[#0E1729]/95" />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_55%_at_70%_35%,rgba(217,174,120,0.22),transparent_70%)]" />
        {/* Legibility only where the copy sits — a soft shade, not a wall, so the light still reads */}
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(120%_62%_at_50%_58%,rgba(11,18,32,0.58),rgba(11,18,32,0.22)_60%,transparent_85%)] lg:bg-[radial-gradient(52%_60%_at_50%_56%,rgba(11,18,32,0.6),rgba(11,18,32,0.25)_55%,transparent_80%)]" />
        <Grain opacity={0.16} />
        <div aria-hidden className="pointer-events-none absolute inset-x-3 bottom-3 top-1.5 border border-[#E6C9A0]/15 sm:inset-x-5 sm:bottom-5 sm:top-2" />

        <motion.div
          style={{ opacity: fade }}
          className="relative mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-end px-5 pb-10 pt-[120px] text-center sm:px-8 sm:pb-14 lg:max-w-7xl lg:justify-center lg:pb-14 lg:pt-[118px]"
        >
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.5 }}
            className="inline-flex w-fit items-center gap-3 border border-[#E6C9A0]/35 bg-[#0B1220]/40 px-3.5 py-2 font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-[#F0DDBF] backdrop-blur-sm"
          >
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#E6C9A0] opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#E6C9A0]" />
            </span>
            {MANDATES.length} properties open now<span className="hidden sm:inline">&nbsp;· Tamil Nadu</span>
          </motion.p>

          <h1 className="mx-auto mt-6 [text-shadow:0_2px_30px_rgba(0,0,0,0.35)] lg:mt-8 lg:flex lg:items-baseline lg:justify-center lg:gap-[0.32em] lg:whitespace-nowrap">
            <span className="block overflow-hidden lg:pb-2">
              <motion.span
                className="block font-display text-[2.75rem] font-normal leading-[1.02] tracking-[0.02em] text-[#FBF8F2] min-[380px]:text-[3rem] sm:text-[4rem] lg:text-[3.6rem] xl:text-[4.9rem] 2xl:text-[5.6rem]"
                initial={{ y: '105%' }}
                animate={{ y: 0 }}
                transition={{ duration: 1.1, ease: EASE, delay: 0.35 }}
              >
                Land that
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-1 lg:pb-2">
              <motion.span
                className="block font-serif text-[3.2rem] font-normal italic leading-[1] text-[#EBCB9C] min-[380px]:text-[3.5rem] sm:text-[4.8rem] lg:text-[4.3rem] xl:text-[5.85rem] 2xl:text-[6.7rem]"
                initial={{ y: '105%' }}
                animate={{ y: 0 }}
                transition={{ duration: 1.1, ease: EASE, delay: 0.5 }}
              >
                outlives us.
              </motion.span>
            </span>
          </h1>

          <motion.p
            initial={{ y: 10 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.2 }}
            className="mx-auto mt-5 max-w-[34rem] font-sans text-[16px] leading-[1.65] text-[#F7F3EC]/90 [text-shadow:0_1px_18px_rgba(0,0,0,0.55)] sm:mt-6 sm:max-w-2xl sm:text-[17.5px] lg:mt-7 lg:max-w-[58rem] lg:text-[17px] lg:leading-[1.7] xl:max-w-[60rem] xl:text-[19px]"
          >
            Land banks, solar plants, quarries and city property across Tamil Nadu — each represented directly by our desk.
            <span className="hidden sm:inline"> Browse the pipeline, shortlist what fits, and speak to us privately.</span>
          </motion.p>

          {/* Explore: one tap into the pipeline by type */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE, delay: 1 }}
            className="mx-auto mt-8 w-full max-w-2xl border border-[#E6C9A0]/25 bg-[#0B1220]/55 p-4 backdrop-blur-md sm:p-5 lg:mt-10 lg:max-w-[52rem] lg:px-8 lg:py-6"
          >
            <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D9AE78]">Explore by type</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {counts.map(c => (
                <Link
                  key={c.key}
                  href={`/properties?cat=${c.key}`}
                  className="group/c inline-flex h-10 items-center gap-2.5 border border-white/20 bg-white/[0.04] px-3.5 font-sans text-[13px] text-[#F7F3EC] transition-colors hover:border-[#E6C9A0] hover:bg-[#F7F3EC] hover:text-[#15213A]"
                >
                  {c.label}
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#E6C9A0]/20 px-1.5 text-[11px] font-semibold text-[#F0DDBF] group-hover/c:bg-[#15213A] group-hover/c:text-[#F7F3EC]">
                    {c.n}
                  </span>
                </Link>
              ))}
            </div>
            <div className="mt-4 flex flex-col items-center gap-3 border-t border-white/10 pt-4 sm:flex-row sm:justify-center sm:gap-8">
              <Button variant="light" arrow href="/properties" className="w-full sm:w-auto">
                View all {MANDATES.length} properties
              </Button>
              <button
                onClick={onListProperty}
                className="font-sans text-[14px] text-[#F7F3EC]/85 underline decoration-[#D9AE78]/70 underline-offset-[6px] transition-colors hover:text-[#F7F3EC]"
              >
                Own land or property? <span className="whitespace-nowrap font-semibold text-[#F0DDBF]">List it with us →</span>
              </button>
            </div>
          </motion.div>

          {/* The numbers — centred beneath, like a plate in a monograph */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, ease: EASE, delay: 1.15 }}
            className="mx-auto mt-9 w-full max-w-2xl sm:mt-10 lg:max-w-[52rem]"
          >
            <dl className="grid grid-cols-3 border-y border-[#E6C9A0]/25 py-5 sm:py-6">
              {[
                [`${PORTFOLIO_ACRES.toLocaleString('en-IN')}+`, 'Acres represented'],
                [String(MANDATES.length), 'Properties open'],
                [String(counts.length), 'Asset types'],
              ].map(([v, k], i) => (
                <div key={k} className={`flex flex-col items-center px-2 text-center ${i ? 'border-l border-[#E6C9A0]/30' : ''}`}>
                  <dt className="order-2 mt-2 font-sans text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#F0DDBF] sm:text-[11px]">{k}</dt>
                  <dd className="order-1 font-serif text-[2.1rem] leading-none text-[#FBF8F2] [text-shadow:0_2px_24px_rgba(0,0,0,0.45)] sm:text-[2.8rem] lg:text-[3.2rem]">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 font-serif text-[1.05rem] italic text-[#EBCB9C] lg:text-[1.15rem]">
              Every one a direct owner mandate.
            </p>
          </motion.div>
        </motion.div>
      </section>

      {/* Regions band */}
      <div className="relative overflow-hidden border-b border-[#B0834A]/25 bg-[#15213A] py-4" aria-label="Regions we represent">
        <div className="flex w-max animate-[tharaga-marquee_52s_linear_infinite] motion-reduce:animate-none">
          {[0, 1].map(k => (
            <ul key={k} className="flex shrink-0 items-center" aria-hidden={k === 1}>
              {REGIONS.map(r => (
                <li key={r} className="flex items-center font-sans text-[12px] font-medium uppercase tracking-[0.24em] text-[#E6C9A0]/90">
                  <span className="px-7">{r}</span>
                  <span className="h-1 w-1 rotate-45 bg-[#B0834A]" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </>
  )
}
