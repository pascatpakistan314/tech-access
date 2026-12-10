'use client'

import { useState } from 'react'
import { IconStar } from './icons'

const LABELS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent']

export default function ReviewForm({ productId }) {
    const [message, setMessage] = useState('')
    const [error, setError] = useState('')
    const [pending, setPending] = useState(false)
    const [rating, setRating] = useState(0)
    const [hover, setHover] = useState(0)
    const onSubmit = async (event) => {
        event.preventDefault()
        const formNode = event.currentTarget
        setError('')
        setMessage('')
        if (!rating) {
            setError('Choose a rating from 1 to 5 stars.')
            return
        }
        setPending(true)
        const form = new FormData(formNode)
        try {
            const response = await fetch('/api/reviews', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                body: JSON.stringify({
                    productId,
                    name: form.get('name'),
                    email: form.get('email'),
                    review: form.get('review'),
                    rating,
                    company: form.get('company'),
                }),
            })
            const data = await response.json()
            if (!response.ok) {
                setError(data.error || 'Could not send that review.')
                return
            }
            setMessage(data.message || 'Thanks. Your review was submitted and will appear after approval.')
            formNode.reset()
            setRating(0)
        } catch {
            setError('Could not send that review.')
        } finally {
            setPending(false)
        }
    }
    const shown = hover || rating
    return (
        <form onSubmit={onSubmit} className="relative grid gap-3 text-sm" noValidate>
            <h3 className="text-lg font-bold text-ink">Write a review</h3>
            <fieldset>
                <legend className="field-label">Your rating</legend>
                <div className="mt-1 flex flex-wrap items-center gap-0.5 sm:gap-1" onMouseLeave={() => setHover(0)}>
                    {[1, 2, 3, 4, 5].map((value) => (
                        <label key={value} className="inline-flex h-11 w-10 cursor-pointer sm:w-11 items-center justify-center rounded-full hover:bg-white" onMouseEnter={() => setHover(value)}>
                            <input type="radio" name="rating" value={value} checked={rating === value} onChange={() => setRating(value)} className="sr-only" />
                            <IconStar size={28} weight={value <= shown ? 'fill' : 'regular'} className={value <= shown ? 'text-amber-500' : 'text-muted'} />
                            <span className="sr-only">{value} {value === 1 ? 'star' : 'stars'}</span>
                        </label>
                    ))}
                    <span className="ml-1 whitespace-nowrap text-xs font-medium text-muted" aria-live="polite">{shown ? LABELS[shown] : 'Tap a star'}</span>
                </div>
            </fieldset>
            <label htmlFor="review-name" className="field-label">Name</label>
            <input id="review-name" name="name" required minLength={2} maxLength={80} autoComplete="name" className="field" />
            <label htmlFor="review-body" className="field-label">Comment</label>
            <textarea id="review-body" name="review" required minLength={8} maxLength={2000} rows={4} className="field" />
            <label htmlFor="review-email" className="field-label">Email <span className="font-normal text-muted">(optional, never shown)</span></label>
            <input id="review-email" name="email" type="email" autoComplete="email" className="field" />
            <div className="absolute -left-[9999px]" aria-hidden="true">
                <label htmlFor="review-company">Company</label>
                <input id="review-company" name="company" tabIndex={-1} autoComplete="off" />
            </div>
            <button type="submit" disabled={pending} className="btn btn-primary mt-1">{pending ? 'Sending…' : 'Submit review'}</button>
            <p className="text-xs text-muted">Reviews are checked by the store before they appear.</p>
            {message && <p role="status" className="font-medium text-brandtext">{message}</p>}
            {error && <p role="alert" className="text-danger">{error}</p>}
        </form>
    )
}
