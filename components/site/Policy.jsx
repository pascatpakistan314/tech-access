import { pageMetadata } from '@/lib/seo'

export function policyMetadata(title, description, path) {
    return pageMetadata({ title, description, path })
}

export default function Policy({ title, children }) {
    return (
        <article className="page">
            <h1 className="page-title">{title}</h1>
            <div className="card mt-6 space-y-4 p-6 text-sm leading-7 text-body">{children}</div>
        </article>
    )
}
