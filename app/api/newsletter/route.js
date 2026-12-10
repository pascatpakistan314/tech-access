import { appendFile, mkdir } from 'fs/promises'
import path from 'path'
import { redirectTo } from '@/lib/public-url'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const SAVED = 'Thanks. We will email you when there is something new.'

async function readEmail(request) {
    const type = request.headers.get('content-type') || ''
    if (type.includes('application/json')) {
        const body = await request.json().catch(() => ({}))
        return String(body?.email || '')
    }
    const form = await request.formData()
    return String(form.get('email') || '')
}

function wantsJson(request) {
    const type = request.headers.get('content-type') || ''
    const accept = request.headers.get('accept') || ''
    return type.includes('application/json') || accept.includes('application/json')
}

export async function POST(request) {
    const email = (await readEmail(request)).trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        if (wantsJson(request)) return Response.json({ error: 'Enter a valid email.' }, { status: 400 })
        return redirectTo(request, '/')
    }
    const directory = path.join(process.cwd(), 'data')
    await mkdir(directory, { recursive: true })
    await appendFile(path.join(directory, 'newsletter.txt'), `${new Date().toISOString()} ${email}\n`, 'utf8')
    if (wantsJson(request)) return Response.json({ ok: true, message: SAVED })
    return redirectTo(request, '/?joined=1')
}
