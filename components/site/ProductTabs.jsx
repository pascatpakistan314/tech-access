'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'

export default function ProductTabs({ tabs }) {
    const [active, setActive] = useState(tabs[0]?.id || '')
    const listRef = useRef(null)
    const [bar, setBar] = useState({ left: 0, width: 0 })
    useEffect(() => {
        const sync = () => {
            const id = window.location.hash.replace('#', '')
            if (tabs.some((tab) => tab.id === id)) setActive(id)
        }
        sync()
        window.addEventListener('hashchange', sync)
        return () => window.removeEventListener('hashchange', sync)
    }, [tabs])
    const current = tabs.find((tab) => tab.id === active) || tabs[0]
    useLayoutEffect(() => {
        const list = listRef.current
        const button = list?.querySelector('[aria-selected="true"]')
        if (!list || !button) return undefined
        const place = () => {
            setBar({ left: button.offsetLeft, width: button.offsetWidth })
        }
        place()
        list.addEventListener('scroll', place, { passive: true })
        window.addEventListener('resize', place)
        return () => {
            list.removeEventListener('scroll', place)
            window.removeEventListener('resize', place)
        }
    }, [current?.id, tabs])
    return (
        <div className="mt-12">
            <div className="tab-fade">
                <div ref={listRef} role="tablist" aria-label="Product information" className="no-scrollbar relative flex max-w-full gap-1 overflow-x-auto border-b border-line">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            id={`tab-${tab.id}`}
                            aria-selected={current?.id === tab.id}
                            aria-controls={`panel-${tab.id}`}
                            className={`relative z-10 inline-flex min-h-11 shrink-0 items-center whitespace-nowrap px-4 text-sm font-medium ${current?.id === tab.id ? 'text-brandtext' : 'text-ink'}`}
                            onClick={() => setActive(tab.id)}
                        >
                            {tab.label}
                        </button>
                    ))}
                    <span className="pointer-events-none absolute bottom-0 h-0.5 bg-brand transition-[left,width] duration-200" style={{ left: bar.left, width: bar.width }} aria-hidden="true" />
                </div>
            </div>
            {current && (
                <div role="tabpanel" id={`panel-${current.id}`} aria-labelledby={`tab-${current.id}`} className="rounded-b-card bg-white p-5">
                    {current.content}
                </div>
            )}
        </div>
    )
}
