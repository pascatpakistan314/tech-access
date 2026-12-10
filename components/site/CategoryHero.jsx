import Breadcrumbs from '@/components/site/Breadcrumbs'
import { imageAlt, mediaSrc } from '@/lib/media'
import Image from 'next/image'
import Link from 'next/link'

export default function CategoryHero({ eyebrow = 'Tech Accessories', title, text, image, imageAlt: alt, cta = 'Shop the collection', href = '#products', crumbs = [] }) {
    const src = mediaSrc(image)
    return (
        <div className="navy-panel">
            <div className="relative grid items-center gap-3 p-5 md:grid-cols-[1.15fr_0.85fr] md:gap-8 md:p-10">
                <div>
                    <p className="pill-accent">{eyebrow}</p>
                    {crumbs.length > 0 && <div className="mt-2"><Breadcrumbs items={crumbs} tone="inverse" /></div>}
                    <h1 className="mt-2 max-w-xl text-3xl font-bold leading-tight text-white sm:text-5xl">{title}</h1>
                    {text && <p className="mt-3 max-w-lg text-sm text-white/95 sm:text-base">{text}</p>}
                    <Link href={href} className="btn btn-light mt-5">{cta}</Link>
                </div>
                {src && (
                    <div className="hidden h-28 items-center justify-center md:flex md:h-64">
                        <Image src={src} alt={alt || imageAlt(image, title)} width={520} height={520} priority className="max-h-28 w-auto object-contain md:max-h-56" sizes="(max-width: 768px) 180px, 360px" />
                    </div>
                )}
            </div>
        </div>
    )
}
