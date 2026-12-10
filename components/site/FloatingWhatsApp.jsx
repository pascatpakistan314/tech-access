'use client'

import { getSite } from '@/config/site'
import { whatsappLink } from '@/lib/whatsapp'
import { IconWhatsApp } from './icons'
import { usePathname } from 'next/navigation'
import { useLayoutEffect, useState } from 'react'

function expectedBox() {
    const mobile = window.innerWidth < 768
    const size = mobile ? 44 : 52
    const edge = mobile ? 12 : 16
    const nav = mobile ? 64 : 0
    const bottom = mobile ? nav + 8 : edge
    return {
        x: window.innerWidth - edge - size,
        y: window.innerHeight - bottom - size,
        width: size,
        height: size,
    }
}

function hitsInteractive(box) {
    const nodes = document.querySelectorAll('a, button, input, select, textarea, summary')
    for (const node of nodes) {
        if (node.closest('[data-wa-float]')) continue
        if (node.closest('[aria-label="Mobile"]')) continue
        const style = getComputedStyle(node)
        if (style.visibility === 'hidden' || style.display === 'none' || style.pointerEvents === 'none') continue
        const rect = node.getBoundingClientRect()
        if (rect.width < 8 || rect.height < 8) continue
        if (rect.bottom <= 0 || rect.top >= window.innerHeight) continue
        const overlap = box.x < rect.x + rect.width - 1
            && box.x + box.width > rect.x + 1
            && box.y < rect.y + rect.height - 1
            && box.y + box.height > rect.y + 1
        if (overlap) return true
    }
    return false
}

export default function FloatingWhatsApp() {
    const site = getSite()
    const pathname = usePathname()
    const href = whatsappLink(`Hello ${site.name}, I need help with an order.`)
    const [hidden, setHidden] = useState(false)
    const onProduct = pathname?.startsWith('/product')

    useLayoutEffect(() => {
        if (onProduct) return undefined
        let frame = 0
        const evaluate = () => {
            frame = 0
            if (window.innerWidth < 768 || document.documentElement.dataset.overlayOpen === 'true' || document.querySelector('[data-sticky-bar]')) {
                setHidden(true)
                return
            }
            const box = expectedBox()
            // 1.7: hide over the newsletter band and the whole footer, so it never covers the
            // address, contact links or payment badges.
            let overBand = false
            for (const band of document.querySelectorAll('[data-newsletter], footer')) {
                const rect = band.getBoundingClientRect()
                if (box.y < rect.bottom - 1 && box.y + box.height > rect.top + 1 && box.x < rect.right - 1 && box.x + box.width > rect.left + 1) overBand = true
            }
            setHidden(overBand || hitsInteractive(box))
        }
        const schedule = () => {
            if (frame) return
            frame = window.requestAnimationFrame(evaluate)
        }
        evaluate()
        const timer = window.setInterval(schedule, 200)
        window.addEventListener('scroll', schedule, { passive: true })
        window.addEventListener('resize', schedule)
        const observer = new MutationObserver(schedule)
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-overlay-open'] })
        return () => {
            window.clearInterval(timer)
            window.removeEventListener('scroll', schedule)
            window.removeEventListener('resize', schedule)
            observer.disconnect()
            if (frame) window.cancelAnimationFrame(frame)
        }
    }, [onProduct, pathname])

    if (onProduct) return null
    return (
        <aside aria-label="Chat on WhatsApp">
            <a href={href} target="_blank" rel="noopener noreferrer" data-wa-float="true" data-hidden={hidden ? 'true' : 'false'} className="wa-float" aria-label="WhatsApp">
                <IconWhatsApp size={28} />
            </a>
        </aside>
    )
}
