'use client';

import { useState, useMemo } from 'react';
import { MOCK_CATALOG_ANIMES } from '@/app/data/anime-catalog.mock';
import { AnimeFormatType, FORMATS_METADATA } from '../types/types.types';

export function useTypeAnime() {
  const [selectedFormat, setSelectedFormat] = useState<AnimeFormatType>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ONGOING' | 'COMPLETED'>('ALL');
  const [sortBy, setSortBy] = useState<'rating' | 'popular' | 'latest'>('popular');

  const currentFormatMeta = useMemo(() => {
    return FORMATS_METADATA.find((f) => f.type === selectedFormat) || FORMATS_METADATA[0];
  }, [selectedFormat]);

  const formatCounts = useMemo(() => {
    const counts: Record<string, number> = {
      ALL: MOCK_CATALOG_ANIMES.length,
      TV: 0,
      MOVIE: 0,
      OVA: 0,
      SPECIAL: 0,
    };
    MOCK_CATALOG_ANIMES.forEach((a) => {
      if (counts[a.type] !== undefined) {
        counts[a.type]++;
      }
    });
    return counts;
  }, []);

  const filteredAnimes = useMemo(() => {
    let list = [...MOCK_CATALOG_ANIMES];

    if (selectedFormat !== 'ALL') {
      list = list.filter((a) => a.type === selectedFormat);
    }

    if (statusFilter !== 'ALL') {
      list = list.filter((a) => a.status === statusFilter);
    }

    switch (sortBy) {
      case 'rating':
        list.sort((a, b) => b.rating - a.rating);
        break;
      case 'popular':
        list.sort((a, b) => b.views - a.views);
        break;
      case 'latest':
        list.sort((a, b) => b.year - a.year);
        break;
    }

    return list;
  }, [selectedFormat, statusFilter, sortBy]);

  return {
    selectedFormat,
    setSelectedFormat,
    statusFilter,
    setStatusFilter,
    sortBy,
    setSortBy,
    currentFormatMeta,
    formatCounts,
    filteredAnimes,
    totalCount: filteredAnimes.length,
  };
}
