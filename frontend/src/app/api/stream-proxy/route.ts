import { NextRequest, NextResponse } from 'next/server';

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
      'Access-Control-Allow-Headers': '*',
    },
  });
}

export async function GET(request: NextRequest) {
  const targetUrl = request.nextUrl.searchParams.get('url');

  if (!targetUrl) {
    return new NextResponse('Missing url parameter', { status: 400 });
  }

  // Security check: Only allow our trusted CloudFront domain
  if (!targetUrl.startsWith('https://d31hqr84vlcjuz.cloudfront.net/')) {
    return new NextResponse('Forbidden domain', { status: 403 });
  }

  const range = request.headers.get('range');
  const headers: Record<string, string> = {};
  if (range) {
    headers['range'] = range;
  }

  try {
    const upstreamRes = await fetch(targetUrl, {
      headers,
      cache: 'no-store',
    });

    const responseHeaders = new Headers();
    upstreamRes.headers.forEach((val, key) => {
      const lower = key.toLowerCase();
      if (
        [
          'content-type',
          'content-length',
          'content-range',
          'accept-ranges',
          'cache-control',
          'etag',
          'last-modified',
        ].includes(lower)
      ) {
        responseHeaders.set(key, val);
      }
    });

    responseHeaders.set('Access-Control-Allow-Origin', '*');
    responseHeaders.set('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
    responseHeaders.set('Access-Control-Allow-Headers', '*');

    return new NextResponse(upstreamRes.body, {
      status: upstreamRes.status,
      headers: responseHeaders,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[StreamProxy] Error fetching upstream:', msg);
    return new NextResponse('Stream proxy error: ' + msg, { status: 502 });
  }
}
