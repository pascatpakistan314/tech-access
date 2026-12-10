'use client'

import { useId, useState } from 'react'

// Pill tabs that switch one product row. Every panel is rendered on the server (so search engines and
// no-script visitors get all of them); this only decides which one shows.
export default function TabRail({ tabs = [], children }) {
    const base = useId()
    const [active, setActive] = useState(0)
    const panels = Array.isArray(children) ? children : [children]
    const onKey = (event) => {
        const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
        if (!step) return
        event.preventDefault()
        const next = (active + step + tabs.length) % tabs.length
        setActive(next)
        document.getElementById(`${base}-tab-${next}`)?.focus()
    }
    return (
        <div>
            <div role="tablist" aria-label="Departments" className="tab-rail -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" onKeyDown={onKey}>
                {tabs.map((tab, index) => (
                    <button
                        key={tab.id}
                        id={`${base}-tab-${index}`}
                        type="button"
                        role="tab"
                        aria-selected={index === active}
                        aria-controls={`${base}-panel-${index}`}
                        tabIndex={index === active ? 0 : -1}
                        onClick={() => setActive(index)}
                        className={`tab-pill ${index === active ? 'is-active' : ''}`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>
            {panels.map((panel, index) => (
                <div key={tabs[index]?.id || index} id={`${base}-panel-${index}`} role="tabpanel" aria-labelledby={`${base}-tab-${index}`} hidden={index !== active} className="mt-5">
                    {panel}
                </div>
            ))}
        </div>
    )
}
