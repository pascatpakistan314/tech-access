'use client'

import Loading from "@/components/Loading"
import { safeInternalPath } from "@/lib/safe-url"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

export default function LoadingPage() {
    const router = useRouter()

    useEffect(() => {
        const params = new URLSearchParams(window.location.search)
        const url = safeInternalPath(params.get('nextUrl') || '')

        if (url) {
            setTimeout(() => {
                router.push(url)
            }, 8000)
        }
    }, [router])

    return <Loading />
}
