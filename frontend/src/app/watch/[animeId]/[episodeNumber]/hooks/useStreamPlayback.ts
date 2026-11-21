'use client';

import { useState, useEffect, useCallback } from 'react';
import { StreamPlayResponse } from '../types/watch.types';
import { fetchStreamInfo } from '../services/stream.service';

export function useStreamPlayback(mediaAssetId: string) {
  const [streamData, setStreamData] = useState<StreamPlayResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadStream = useCallback(async () => {
    if (!mediaAssetId) return;

    setIsLoading(true);
    setError(null);

    try {
      const data = await fetchStreamInfo(mediaAssetId);
      setStreamData(data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(msg);
      console.error('[useStreamPlayback] Error:', msg);
    } finally {
      setIsLoading(false);
    }
  }, [mediaAssetId]);

  useEffect(() => {
    loadStream();
  }, [loadStream]);

  return {
    streamData,
    isLoading,
    error,
    refetch: loadStream,
  };
}
