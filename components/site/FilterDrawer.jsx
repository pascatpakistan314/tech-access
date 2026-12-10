'use client'

import { useEffect, useId, useRef, useState } from 'react'

export default function FilterDrawer({ children }) {
    const [open, setOpen] = useState(false)
    const titleId = useId()
    const panel = useRef(null)
    // Desktop: filters apply as soon as they change (native change fires on release / blur).
    // Mobile drawer keeps its Apply button so several filters can be picked first.
    useEffect(() => {
        const node = panel.current
        if (!node) return undefined
        const onChange = (event) => {
            if (open || !window.matchMedia('(min-width: 1024px)').matches) return
            const form = event.target?.form
            if (form) form.requestSubmit()
        }
        node.addEventListener('change', onChange)
        return () => node.removeEventListener('change', onChange)
    }, [open])
    useEffect(() => {
        if (!open) return undefined
        const onKey = (event) => {
            if (event.key === 'Escape') setOpen(false)
        }
        document.addEventListener('keydown', onKey)
        document.documentElement.dataset.overlayOpen = 'true'
        return () => {
            document.removeEventListener('keydown', onKey)
            if (!document.querySelector('[data-overlay-panel="true"]')) delete document.documentElement.dataset.overlayOpen
        }
    }, [open])
    return (
        <>
            <button type="button" className="btn btn-outline mb-3 lg:hidden" onClick={() => setOpen(true)}>Filters</button>
            {open && <button type="button" aria-label="Close filters" className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />}
            <aside
                ref={panel}
                id={titleId}
                role={open ? 'dialog' : undefined}
                aria-modal={open ? true : undefined}
                aria-label="Filters"
                data-overlay-panel={open ? 'true' : undefined}
                className={open
                    ? 'motion-drawer fixed inset-x-0 top-0 z-[60] flex flex-col rounded-t-card bg-white p-4 shadow-2xl lg:static lg:inset-auto lg:z-auto lg:block lg:max-h-none lg:overflow-visible lg:rounded-card lg:p-4 lg:shadow-sm'
                    : 'hidden rounded-card border border-line bg-white p-4 shadow-sm lg:block'}
                style={open ? { bottom: 'var(--nav-h)' } : undefined}
            >
                <div className="mb-3 flex items-center justify-between lg:hidden">
                    <p className="font-semibold text-ink">Filters</p>
                    <button type="button" className="inline-flex min-h-11 items-center text-sm text-brandtext" onClick={() => setOpen(false)}>Close</button>
                </div>
                <div className="min-h-0 flex-1 overflow-auto lg:overflow-visible">{children}</div>
                <button type="submit" className={`btn btn-primary mt-3 w-full shrink-0 ${open ? '' : 'lg:hidden'}`}>Apply</button>
            </aside>
        </>
    )
}
