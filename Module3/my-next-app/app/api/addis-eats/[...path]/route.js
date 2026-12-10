import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

async function proxy(request, { params }) {
  const { path } = await params
  const url = new URL(request.url)
  const baseUrl = (process.env.ADDIS_EATS_API_URL || 'http://localhost:3000/api').replace(/\/$/, '')
  const target = `${baseUrl}/${path.join('/')}${url.search}`
  const headers = new Headers({ Accept: 'application/json' })

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    headers.set('Content-Type', 'application/json')
  }

  let body
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    body = await request.text() || undefined
  }

  try {
    const response = await fetch(target, {
      method: request.method,
      headers,
      body,
      cache: 'no-store',
    })
    const text = await response.text()
    return new NextResponse(text, {
      status: response.status,
      headers: {
        'Content-Type': response.headers.get('Content-Type') || 'application/json',
        'Cache-Control': 'no-store',
      },
    })
  } catch {
    return NextResponse.json(
      { error: 'The Addis Eats API is unavailable. Start it on port 3000 first.' },
      { status: 503 },
    )
  }
}

export const GET = proxy
export const POST = proxy
export const PATCH = proxy
export const PUT = proxy
export const DELETE = proxy
