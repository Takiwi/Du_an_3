'use client';

import { useMemo } from 'react';
import { useStreamControllerCreateUrl } from '@/generated/stream/stream/stream';
import { parseApiError } from '@/libs/utils/api-error.util';
import { StreamPlayResponse } from '../types/watch.types';

export function useStreamPlayback(mediaAssetId: string) {
  const {
    data: streamRes,
    isLoading,
    error: rawError,
    refetch,
  } = useStreamControllerCreateUrl(mediaAssetId, {
    query: {
      enabled: Boolean(mediaAssetId),
      retry: 1,
    },
  });

  const streamData = useMemo<StreamPlayResponse | null>(() => {
    const payload = streamRes?.data;
    if (!payload?.manifestUrl) return null;

    return {
      manifestUrl: payload.manifestUrl,
      signedParams: {
        policy: payload.signedParams?.policy ?? '',
        signature: payload.signedParams?.signature ?? '',
        keyPairId: payload.signedParams?.keyPairId ?? '',
      },
      expiresAt: payload.expiresAt ?? 0,
    };
  }, [streamRes]);

  const error = rawError
    ? parseApiError(rawError, 'Không thể tải luồng phát video.')
    : null;

  return {
    streamData,
    isLoading: Boolean(mediaAssetId) && isLoading,
    error,
    refetch: () => {
      refetch();
    },
  };
}
