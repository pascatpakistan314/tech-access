import { imageAlt, mediaSrc } from '@/lib/media'
import Image from 'next/image'
import Link from 'next/link'

export default function Hero({ product, tagline }) {
    const image = product?.images?.[0]
    const src = mediaSrc(image)
    return (
        <div className="hero-in relative overflow-hidden rounded-card bg-gradient-to-br from-mint via-white to-mint2 p-5 sm:p-8">
            <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-brand/10" aria-hidden="true" />
            <div className="pointer-events-none absolute -bottom-16 right-10 h-40 w-40 rounded-full bg-brand/10" aria-hidden="true" />
            <div className="relative grid grid-cols-[1fr_5.5rem] items-center gap-3 md:grid-cols-[1.15fr_0.85fr] md:gap-8">
                <div className="min-w-0">
                    <p className="text-sm font-semibold text-brandtext">{tagline}</p>
                    <h1 className="mt-2 max-w-xl text-[1.65rem] font-semibold leading-tight text-brandtext sm:text-4xl lg:text-[2.35rem] lg:leading-[1.12]">Accessories for your phone, car, home and everyday.</h1>
                    <div className="mt-4 flex flex-wrap gap-2 sm:mt-5 sm:gap-3">
                        <Link href="/shop" className="btn btn-primary">Shop now</Link>
                        <Link href="#categories" className="btn btn-outline">Browse categories</Link>
                    </div>
                </div>
                {src && (
                    <div className="float-cutout relative flex h-24 items-center justify-center md:h-64">
                        <span className="absolute inset-1 rounded-full bg-brand/20 md:inset-6" aria-hidden="true" />
                        <Image src={src} alt={imageAlt(image, product.name)} width={520} height={520} priority className="relative max-h-24 w-auto object-contain md:max-h-60" sizes="(max-width: 768px) 96px, 360px" />
                    </div>
                )}
            </div>
        </div>
    )
}
