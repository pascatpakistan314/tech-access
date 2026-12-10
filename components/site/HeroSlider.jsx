'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { IconArrowRight, IconZap } from './icons'

// Positions on the stage for up to four real cut-out photos (percent of the stage box).
const SPOTS = [
    { left: '29%', top: '10%', width: '42%', height: '74%', z: 3 },
    { left: '6%', top: '44%', width: '28%', height: '42%', z: 2 },
    { left: '66%', top: '46%', width: '28%', height: '40%', z: 4 },
    { left: '50%', top: '68%', width: '19%', height: '25%', z: 5 },
]

export function Stage({ items = [], priority = false, className = '', animate = false }) {
    return (
        <div className={`stage ${className}${animate ? ' stage-animated' : ''}`} aria-hidden="true">
            <span className="stage-glow" />
            <span className="stage-arc" />
            <span className="stage-podium" />
            <span className="stage-shadow" />
            {items.slice(0, 4).map((item, index) => {
                const spot = SPOTS[index]
                return (
                    <span key={item.src} className="stage-item" style={{ left: spot.left, top: spot.top, width: spot.width, height: spot.height, zIndex: spot.z }}>
                        <span className={`stage-float flex h-full w-full items-end justify-center stage-float-${index}`}>
                        <Image src={item.src} alt="" width={420} height={420} priority={priority && index === 0} sizes="(max-width: 768px) 40vw, 220px" className="max-h-full w-auto object-contain" />
                        </span>
                    </span>
                )
            })}
        </div>
    )
}

export default function HeroSlider({ slides = [] }) {
    const [index, setIndex] = useState(0)
    const count = slides.length
    // Autoplay: advance every 6s on desktop and mobile. Only pauses while the tab is hidden.
    // It does not pause on hover (a desktop mouse often rests over the hero) or for reduced
    // motion (reduced motion only removes the float and the fade). Changing the slide by hand
    // restarts the 6s countdown.
    useEffect(() => {
        if (count < 2) return undefined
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
    }, [count, index])
    if (!count) return null
    return (
        <div
            role="region"
            aria-roledescription="carousel"
            aria-label="Featured"
            className="navy-panel hero-in"
        >
            <div className="grid">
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
                            className="hero-slide grid items-center gap-4 px-5 pb-12 pt-6 [grid-area:1/1] sm:px-10 md:min-h-[420px] md:grid-cols-[1.05fr_0.95fr] md:gap-6 md:py-10"
                        >
                            <div className="relative z-10 min-w-0">
                                <span className="pill-accent hero-pill"><IconZap size={16} className="text-accent" /> {slide.pill}</span>
                                <Heading className="mt-4 max-w-xl text-[1.75rem] font-bold leading-tight text-white sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]">
                                    {slide.title} <span className="text-accent">{slide.accent}</span>
                                </Heading>
                                {slide.text && <p className="mt-3 max-w-md text-sm text-white/95 sm:text-base">{slide.text}</p>}
                                <div className="mt-5 flex flex-wrap gap-3">
                                    <Link href={slide.primary.href} className="btn btn-primary">{slide.primary.label} <IconArrowRight size={16} /></Link>
                                    {slide.secondary && <Link href={slide.secondary.href} className="btn btn-ghost-light">{slide.secondary.label}</Link>}
                                </div>
                            </div>
                            <Stage items={slide.items} priority={slideIndex === 0} animate className="mx-auto aspect-[1.25] w-full max-w-[460px] md:max-w-[520px]" />
                        </div>
                    )
                })}
            </div>
            {count > 1 && (
                <div className="absolute inset-x-0 bottom-3 z-20 flex justify-center gap-1">
                    {slides.map((slide, slideIndex) => (
                        <button
                            key={slide.id}
                            type="button"
                            aria-label={`Show slide ${slideIndex + 1}`}
                            aria-current={slideIndex === index ? 'true' : undefined}
                            onClick={() => setIndex(slideIndex)}
                            className="inline-flex h-11 w-8 items-center justify-center"
                        >
                            <span className={`block h-2 rounded-full transition-all ${slideIndex === index ? 'w-6 bg-accent' : 'w-2 bg-white/60'}`} />
                        </button>
                    ))}
                </div>
            )}
        </div>
    )
}
