'use client'

import { imageSrc } from '@/lib/seo'
import { IconCaretLeft, IconCaretRight } from './icons'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'

export default function Gallery({ images = [], name, saleLabel = '', video = '' }) {
    const slides = images.map((image, index) => ({
        ...image,
        alt: image.alt || `${name}, photo ${index + 1}`,
    }))
    if (video) slides.push({ src: video, alt: `${name} video`, video: true })
    const [active, setActive] = useState(0)
    const [zoomed, setZoomed] = useState(false)
    const startX = useRef(0)
    const count = slides.length
    const current = slides[Math.min(active, Math.max(count - 1, 0))]

    useEffect(() => {
        if (!zoomed) return undefined
        const onKey = (event) => {
            if (event.key === 'Escape') setZoomed(false)
            if (event.key === 'ArrowRight') setActive((index) => (index + 1) % count)
            if (event.key === 'ArrowLeft') setActive((index) => (index - 1 + count) % count)
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [zoomed, count])

    if (!count) {
        return <div className="mint-tile flex h-64 items-center justify-center text-ink">No photo yet</div>
    }

    const go = (delta) => setActive((index) => (index + delta + count) % count)
    const onTouchStart = (event) => { startX.current = event.changedTouches[0].clientX }
    const onTouchEnd = (event) => {
        const delta = event.changedTouches[0].clientX - startX.current
        if (delta > 40) go(-1)
        if (delta < -40) go(1)
    }

    return (
        <div className="flex flex-col gap-3 sm:flex-row">
            {/* Phones: the photo comes first and the thumbnails sit under it. From sm up they run down the left. */}
            <div className="order-2 flex gap-2 overflow-x-auto pb-1 sm:order-1 sm:flex-col sm:pb-0">
                {slides.map((slide, index) => (
                    <button key={`${imageSrc(slide) || slide.src}-${index}`} type="button" onClick={() => setActive(index)} aria-label={slide.video ? `Play video of ${name}` : `Show photo ${index + 1} of ${name}`} className={`inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-card bg-mint p-1 ring-2 ${index === active ? 'ring-brand' : 'ring-transparent'}`}>
                        {slide.video ? (
                            <span className="text-xs font-medium text-brandtext">Video</span>
                        ) : (
                            <Image src={imageSrc(slide)} alt={slide.alt} width={112} height={112} sizes="56px" className="h-full w-full object-contain" />
                        )}
                    </button>
                ))}
            </div>
            <div className="relative order-1 flex aspect-square max-h-[26rem] w-full flex-1 items-center justify-center rounded-card border border-line bg-white p-3 sm:order-2 sm:aspect-auto sm:h-80 sm:max-h-none md:h-[28rem] md:p-8" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
                {saleLabel && <span className="badge badge-sale badge-md absolute left-4 top-4">{saleLabel}</span>}
                {current.video ? (
                    <a href={current.src} target="_blank" rel="noopener noreferrer" className="btn btn-primary">Play video</a>
                ) : (
                    <button type="button" onClick={() => setZoomed(true)} className="flex h-full w-full items-center justify-center" aria-label={`Zoom ${current.alt || name}`}>
                        <Image src={imageSrc(current)} alt={current.alt || name} width={900} height={900} priority className="max-h-full w-auto object-contain" sizes="(max-width: 768px) 90vw, 50vw" />
                    </button>
                )}
                {count > 1 && (
                    <>
                        <span className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-ink/70 px-2.5 py-0.5 text-xs font-medium text-white tabular sm:hidden" aria-hidden="true">{Math.min(active, count - 1) + 1} / {count}</span>
                        <button type="button" aria-label="Previous image" className="absolute left-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-brandtext shadow sm:hidden" onClick={() => go(-1)}><IconCaretLeft size={20} /></button>
                        <button type="button" aria-label="Next image" className="absolute right-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-brandtext shadow sm:hidden" onClick={() => go(1)}><IconCaretRight size={20} /></button>
                    </>
                )}
                {zoomed && !current.video && (
                    <div role="dialog" aria-modal="true" aria-label="Zoomed product photo" className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4" onClick={() => setZoomed(false)}>
                        <Image src={imageSrc(current)} alt={current.alt || name} width={1400} height={1400} className="max-h-[90vh] w-auto object-contain" />
                    </div>
                )}
            </div>
        </div>
    )
}
