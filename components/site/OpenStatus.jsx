'use client'

import { useEffect, useState } from 'react'

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

function label(hour) {
    const suffix = hour >= 12 ? 'pm' : 'am'
    const base = hour % 12 === 0 ? 12 : hour % 12
    return `${base}${suffix}`
}

// Store-local clock, whatever time zone the visitor is in.
function storeNow(timeZone) {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone, weekday: 'long', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date())
    const read = (type) => parts.find((part) => part.type === type)?.value || ''
    const day = DAY_NAMES.indexOf(read('weekday'))
    const hour = Number(read('hour')) % 24
    const minute = Number(read('minute'))
    if (day < 0 || Number.isNaN(hour) || Number.isNaN(minute)) return null
    return { day, time: hour + minute / 60 }
}

function compute(spec) {
    const now = storeNow(spec.timeZone)
    if (!now) return null
    const openToday = spec.days.includes(now.day)
    if (openToday && now.time >= spec.open && now.time < spec.close) return { open: true, text: `Open now · closes ${label(spec.close)}` }
    if (openToday && now.time < spec.open) return { open: false, text: `Closed · opens today ${label(spec.open)}` }
    for (let step = 1; step <= 7; step += 1) {
        const next = (now.day + step) % 7
        if (spec.days.includes(next)) return { open: false, text: `Closed · opens ${step === 1 ? 'tomorrow' : DAY_NAMES[next]} ${label(spec.open)}` }
    }
    return null
}

// Shows nothing until mounted, so the server HTML never carries a stale status.
export default function OpenStatus({ spec, className = '' }) {
    const [status, setStatus] = useState(null)
    useEffect(() => {
        const update = () => {
            try { setStatus(compute(spec)) } catch { setStatus(null) }
        }
        update()
        const timer = window.setInterval(update, 60000)
        return () => window.clearInterval(timer)
    }, [spec])
    if (!status) return null
    return (
        <span role="status" className={`open-status ${className}`} data-open={status.open ? 'true' : 'false'}>
            <span className="open-dot" aria-hidden="true" />
            {status.text}
        </span>
    )
}
