export default function WhatsAppLink({ href, children, className = '' }) {
    return (
        <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
            {children}
        </a>
    )
}
