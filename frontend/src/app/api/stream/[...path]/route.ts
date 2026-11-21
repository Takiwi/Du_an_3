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

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path: pathSegments } = await params;
  const path = pathSegments.join('/');

  const cdn = process.env.CLOUDFRONT_DOMAIN || 'd31hqr84vlcjuz.cloudfront.net';
  const queryString = request.nextUrl.search; // includes ?Policy=...&Signature=...&Key-Pair-Id=...
  const upstreamUrl = `https://${cdn}/${path}${queryString}`;

  const range = request.headers.get('range');
  const headers: Record<string, string> = {};
  if (range) {
    headers['range'] = range;
  }

  try {
    const upstreamRes = await fetch(upstreamUrl, {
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
    console.error('[StreamRoute] Error fetching upstream:', msg);
    return new NextResponse('Stream route error: ' + msg, { status: 502 });
  }
}
