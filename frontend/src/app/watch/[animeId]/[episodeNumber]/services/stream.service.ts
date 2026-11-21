import { StreamPlayResponse } from '../types/watch.types';

export async function fetchStreamInfo(mediaAssetId: string): Promise<StreamPlayResponse> {
  const res = await fetch(`/api/v1/play/${encodeURIComponent(mediaAssetId)}`, {
    cache: 'no-store',
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Failed to fetch stream info (${res.status}): ${errorText}`);
  }

  return res.json();
}
