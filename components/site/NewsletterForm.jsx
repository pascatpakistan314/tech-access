'use client'

import { useState, useSyncExternalStore } from 'react'

const SAVED = 'Thanks. We will email you when there is something new.'

function joinedFromLocation() {
    return new URLSearchParams(window.location.search).get('joined') === '1'
}

export default function NewsletterForm({ variant = 'plain' }) {
    const joined = useSyncExternalStore(() => () => {}, joinedFromLocation, () => false)
    const [message, setMessage] = useState('')
    const shown = message || (joined ? SAVED : '')
    const [error, setError] = useState('')
    const [pending, setPending] = useState(false)

    const onSubmit = async (event) => {
        event.preventDefault()
        setPending(true)
        setError('')
        setMessage('')
        const email = new FormData(event.currentTarget).get('email')
        try {
            const response = await fetch('/api/newsletter', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                body: JSON.stringify({ email }),
            })
            const data = await response.json().catch(() => ({}))
            if (!response.ok) {
                setError(data.error || 'Could not save that email.')
                return
            }
            setMessage(data.message || SAVED)
            event.currentTarget.reset()
        } catch {
            setError('Could not save that email.')
        } finally {
            setPending(false)
        }
    }

    return (
        <form onSubmit={onSubmit} className={variant === 'band' ? '' : 'mt-4 max-w-lg'}>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
                <label htmlFor="newsletter-email" className="sr-only">Email</label>
                <input id="newsletter-email" name="email" type="email" required autoComplete="email" placeholder="Your email address" className="field" />
                <button className={`btn shrink-0 disabled:opacity-60 ${variant === 'band' ? 'btn-light' : 'btn-primary'}`} type="submit" disabled={pending}>{pending ? 'Joining…' : 'Subscribe'}</button>
            </div>
            {shown && <p role="status" className={`mt-2 text-sm ${variant === 'band' ? 'text-white' : 'text-brandtext'}`}>{shown}</p>}
            {error && <p role="alert" className={`mt-2 text-sm ${variant === 'band' ? 'text-red-100' : 'text-danger'}`}>{error}</p>}
        </form>
    )
}
