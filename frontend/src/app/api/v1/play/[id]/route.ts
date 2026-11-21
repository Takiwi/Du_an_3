import { NextRequest, NextResponse } from 'next/server';
import { getSignedUrl } from '@aws-sdk/cloudfront-signer';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const mediaAssetId = id || 'e6d5aa83-53c7-4290-b327-d7aa676a9696';

    const cdn = process.env.CLOUDFRONT_DOMAIN || 'd31hqr84vlcjuz.cloudfront.net';
    const keyPairId = process.env.CLOUDFRONT_KEY_ID || 'K1V3XY9GULJSTD';
    const rawPrivateKeyB64 = process.env.CLOUDFRONT_PRIVATE_KEY_B64;

    if (!rawPrivateKeyB64) {
      return NextResponse.json(
        { error: 'CloudFront private key is not configured' },
        { status: 500 }
      );
    }

    const privateKey = Buffer.from(rawPrivateKeyB64, 'base64').toString('utf-8');
    const ttlSeconds = 3 * 3600;
    const expires = Math.floor(Date.now() / 1000) + ttlSeconds;

    const policy = JSON.stringify({
      Statement: [
        {
          Resource: `https://${cdn}/hls/${mediaAssetId}/*`,
          Condition: { DateLessThan: { 'AWS:EpochTime': expires } },
        },
      ],
    });

    const signed = getSignedUrl({
      url: `https://${cdn}/hls/${mediaAssetId}/master.m3u8`,
      keyPairId,
      privateKey,
      policy,
    });

    const parsedUrl = new URL(signed);
    const searchParams = parsedUrl.searchParams;

    const result = {
      manifestUrl: `https://${cdn}/hls/${mediaAssetId}/master.m3u8`,
      signedParams: {
        policy: searchParams.get('Policy') || '',
        signature: searchParams.get('Signature') || '',
        keyPairId: searchParams.get('Key-Pair-Id') || '',
      },
      expiresAt: expires * 1000,
    };

    return NextResponse.json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('Error creating stream URL:', message);
    return NextResponse.json(
      { error: 'Failed to generate stream URL', details: message },
      { status: 500 }
    );
  }
}
