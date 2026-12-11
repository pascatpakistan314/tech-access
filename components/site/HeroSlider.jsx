'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { IconArrowRight, IconCaretLeft, IconCaretRight, IconPause, IconPlay, IconZap } from './icons'
import { formatMoney } from '@/lib/money'

// Positions on the stage for up to four real cut-out photos (percent of the stage box).
const SPOTS = [
    { left: '24%', top: '4%', width: '50%', height: '84%', z: 3 },
    { left: '6%', top: '44%', width: '28%', height: '42%', z: 2 },
    { left: '66%', top: '46%', width: '28%', height: '40%', z: 4 },
    { left: '50%', top: '68%', width: '19%', height: '25%', z: 5 },
]

// Hero layout: one lead product fills the stage, the others sit small at its feet.
const HERO_SPOTS = [
    { left: '13%', top: '0%', width: '74%', height: '92%', z: 3 },
    { left: '0%', top: '56%', width: '26%', height: '36%', z: 4 },
    { left: '74%', top: '54%', width: '26%', height: '36%', z: 4 },
    { left: '56%', top: '74%', width: '18%', height: '22%', z: 5 },
]

const pad = (value) => String(value).padStart(2, '0')

export function Stage({ items = [], priority = false, className = '', animate = false, lead = false }) {
    const spots = lead ? HERO_SPOTS : SPOTS
    return (
        <div className={`stage ${className}${animate ? ' stage-animated' : ''}`} aria-hidden="true">
            <span className="stage-glow" />
            <span className="stage-arc" />
            <span className="stage-podium" />
            <span className="stage-shadow" />
            {items.slice(0, 4).map((item, index) => {
                const spot = spots[index]
                return (
                    <span key={item.src} className="stage-item" style={{ left: spot.left, top: spot.top, width: spot.width, height: spot.height, zIndex: spot.z }}>
                        <span className={`stage-float flex h-full w-full items-end justify-center stage-float-${index}`}>
                        <Image src={item.src} alt="" width={420} height={420} priority={priority && index === 0} sizes={lead && index === 0 ? '(max-width: 768px) 70vw, 420px' : '(max-width: 768px) 40vw, 220px'} className="max-h-full w-auto object-contain" />
                        </span>
                    </span>
                )
            })}
        </div>
    )
}

export default function HeroSlider({ slides = [] }) {
    const [index, setIndex] = useState(0)
    const [paused, setPaused] = useState(false)
    const [runs, setRuns] = useState(0)
    const touch = useRef(null)
    const count = slides.length
    const go = (step) => { if (count > 1) setIndex((value) => (value + step + count) % count) }
    const togglePaused = () => { setPaused((value) => !value); setRuns((value) => value + 1) }
    const onKeyDown = (event) => {
        if (event.key === 'ArrowRight') { event.preventDefault(); go(1) }
        else if (event.key === 'ArrowLeft') { event.preventDefault(); go(-1) }
    }
    const onTouchStart = (event) => {
        const point = event.touches[0]
        touch.current = point ? { x: point.clientX, y: point.clientY } : null
    }
    const onTouchEnd = (event) => {
        const start = touch.current
        const point = event.changedTouches[0]
        touch.current = null
        if (!start || !point) return
        const dx = point.clientX - start.x
        const dy = point.clientY - start.y
        if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.5) return
        go(dx < 0 ? 1 : -1)
    }
    // Autoplay: advance every 6s on desktop and mobile. Only pauses while the tab is hidden.
    // It does not pause on hover (a desktop mouse often rests over the hero) or for reduced
    // motion (reduced motion only removes the float and the fade). Changing the slide by hand
    // restarts the 6s countdown.
    useEffect(() => {
        if (count < 2 || paused) return undefined
        let onVisible = null
        const timer = window.setTimeout(() => {
            if (document.visibilityState === 'visible') {
                setIndex((value) => (value + 1) % count)
                return
            }
            onVisible = () => {
                if (document.visibilityState !== 'visible') return
                document.removeEventListener('visibilitychange', onVisible)
                onVisible = null
                setIndex((value) => (value + 1) % count)
            }
            document.addEventListener('visibilitychange', onVisible)
        }, 6000)
        return () => {
            window.clearTimeout(timer)
            if (onVisible) document.removeEventListener('visibilitychange', onVisible)
        }
    }, [count, index, paused])
    if (!count) return null
    return (
        <div
            role="region"
            aria-roledescription="carousel"
            aria-label="Featured"
            className="navy-panel hero-in"
            onKeyDown={onKeyDown}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
        >
            <div className="hero-bgs" aria-hidden="true">
                {slides.map((slide, slideIndex) => (
                    <span key={slide.id} className="hero-bg" data-active={slideIndex === index ? 'true' : 'false'} style={{ background: slide.bg || undefined }} />
                ))}
            </div>
            <div className="relative z-[1] grid">
                {slides.map((slide, slideIndex) => {
                    const active = slideIndex === index
                    const Heading = slideIndex === 0 ? 'h1' : 'h2'
                    return (
                        <div
                            key={slide.id}
                            data-active={active ? 'true' : 'false'}
                            aria-hidden={active ? undefined : 'true'}
                            inert={active ? undefined : true}
                            role="group"
                            aria-roledescription="slide"
                            aria-label={`${slideIndex + 1} of ${count}`}
                            className="hero-slide grid items-center gap-4 px-5 pb-16 pt-6 [grid-area:1/1] sm:px-10 md:min-h-[480px] md:grid-cols-[0.9fr_1.1fr] md:gap-2 md:pb-16 md:pt-10"
                        >
                            {slide.word && <span className="hero-word" aria-hidden="true">{slide.word}</span>}
                            <div className="relative z-10 min-w-0">
                                <span className="pill-accent hero-pill"><IconZap size={16} className="text-accent" /> {slide.pill}</span>
                                <Heading className="mt-4 max-w-xl text-[1.85rem] font-extrabold leading-tight text-white sm:text-4xl lg:text-[2.6rem] lg:leading-[1.06] xl:text-[2.85rem]">
                                    {slide.title} <span className="text-accent">{slide.accent}</span>
                                </Heading>
                                {slide.from > 0 && <p className="hero-from">Starting at <span className="tabular">{formatMoney(slide.from)}</span></p>}
                                {slide.text && <p className="mt-3 max-w-md text-sm text-white/95 sm:text-base">{slide.text}</p>}
                                <div className="mt-5 flex flex-wrap gap-3">
                                    <Link href={slide.primary.href} className="btn btn-primary">{slide.primary.label} <IconArrowRight size={16} /></Link>
                                    {slide.secondary && <Link href={slide.secondary.href} className="btn btn-ghost-light">{slide.secondary.label}</Link>}
                                </div>
                                <ul className="hero-ticks">
                                    <li>Cash on delivery</li>
                                    <li>7-day returns</li>
                                    <li>Checked before dispatch</li>
                                </ul>
                            </div>
                            {slide.lead && slide.lead.price > 0 && (
                                <Link href={slide.lead.href} className="hero-tag" aria-label={`${slide.lead.name}, ${formatMoney(slide.lead.price)}`}>
                                    <span className="hero-tag-dot" aria-hidden="true" />
                                    <span className="min-w-0 truncate">{slide.lead.name}</span>
                                    <span className="tabular shrink-0 font-bold text-accent">{formatMoney(slide.lead.price)}</span>
                                    <IconArrowRight size={14} className="shrink-0" />
                                </Link>
                            )}
                            <Stage items={slide.items} priority={slideIndex === 0} animate lead className="mx-auto aspect-[1.15] w-full max-w-[460px] md:-mr-4 md:aspect-[1.02] md:max-w-[600px]" />
                        </div>
                    )
                })}
            </div>
            {count > 1 && (
                <div className="hero-counter">
                    {slides.map((slide, slideIndex) => {
                        const active = slideIndex === index
                        return (
                            <button
                                key={slide.id}
                                type="button"
                                aria-label={`Show slide ${slideIndex + 1} of ${count}`}
                                aria-current={active ? 'true' : undefined}
                                onClick={() => setIndex(slideIndex)}
                                className="hero-count"
                            >
                                <span className="tabular">{pad(slideIndex + 1)}</span>
                                {active && <span className="hero-progress"><span key={`${index}-${runs}`} className="hero-progress-fill" data-paused={paused ? 'true' : undefined} /></span>}
                            </button>
                        )
                    })}
                </div>
            )}
            {count > 1 && (
                <div className="hero-controls">
                    <button type="button" className="hero-control hero-control-arrow" aria-label="Previous slide" onClick={() => go(-1)}><IconCaretLeft size={18} weight="bold" /></button>
                    <button type="button" className="hero-control" aria-label={paused ? 'Play slides' : 'Pause slides'} aria-pressed={paused} onClick={togglePaused}>
                        {paused ? <IconPlay size={16} weight="fill" /> : <IconPause size={16} weight="fill" />}
                    </button>
                    <button type="button" className="hero-control hero-control-arrow" aria-label="Next slide" onClick={() => go(1)}><IconCaretRight size={18} weight="bold" /></button>
                </div>
            )}
        </div>
    )
}
