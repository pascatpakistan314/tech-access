'use client'

import { useLayoutEffect, useRef } from 'react'

export default function Reveal({ children, className = '', delay = 0 }) {
    const ref = useRef(null)
    useLayoutEffect(() => {
        const node = ref.current
        if (!node) return undefined
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
        if (window.matchMedia('(max-width: 767px)').matches) return undefined
        // Automated full-page captures and print never scroll, so never hide content for them.
        if (navigator.webdriver) return undefined
        node.classList.add('reveal-pending')
        if (delay) node.style.transitionDelay = `${delay}ms`
        const show = () => {
            node.classList.add('reveal-in')
            node.classList.remove('reveal-pending')
        }
        const rect = node.getBoundingClientRect()
        if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
            requestAnimationFrame(() => requestAnimationFrame(show))
            return undefined
        }
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return
            show()
            observer.disconnect()
        }, { threshold: 0.12 })
        observer.observe(node)
        const onPrint = () => { show(); observer.disconnect() }
        window.addEventListener('beforeprint', onPrint)
        return () => { observer.disconnect(); window.removeEventListener('beforeprint', onPrint) }
    }, [delay])
    return <div ref={ref} className={className}>{children}</div>
}
