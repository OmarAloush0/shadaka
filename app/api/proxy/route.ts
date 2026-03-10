import { NextResponse, NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const url = searchParams.get('url')

  if (!url) {
    return new NextResponse('Missing url parameter', { status: 400 })
  }

  try {
    const fetchRes = await fetch(url)
    
    // Pass along headers
    const headers = new Headers()
    const contentType = fetchRes.headers.get('content-type')
    const contentLength = fetchRes.headers.get('content-length')
    
    if (contentType) headers.set('Content-Type', contentType)
    if (contentLength) headers.set('Content-Length', contentLength)
    
    // Most importantly, allow cross-origin
    headers.set('Access-Control-Allow-Origin', '*')
    headers.set('Cache-Control', 'public, max-age=31536000, immutable')

    return new NextResponse(fetchRes.body, {
      status: fetchRes.status,
      headers
    })
  } catch (error) {
    console.error('Proxy fetch error:', error)
    return new NextResponse('Fetch failed', { status: 500 })
  }
}
