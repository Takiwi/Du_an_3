'use client';

import { useState, useMemo } from 'react';
import { useAnimeControllerAnimeList } from '@/generated/anime/anime/anime';
import { useCategoryControllerGetCategories } from '@/generated/anime/category/category';
import {
  applyCategoryTitleMap,
  buildCategoryTitleMap,
  mapAnimeDtoToDetail,
  toApiAnimeStatus,
} from '@/libs/utils/anime-mapper.util';
import { AnimeFormatType, FORMATS_METADATA } from '../types/types.types';

export function useTypeAnime() {
  const [selectedFormat, setSelectedFormat] = useState<AnimeFormatType>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ONGOING' | 'COMPLETED'>('ALL');
  const [sortBy, setSortBy] = useState<'rating' | 'popular' | 'latest'>('popular');

  const currentFormatMeta = useMemo(() => {
    return FORMATS_METADATA.find((f) => f.type === selectedFormat) || FORMATS_METADATA[0];
  }, [selectedFormat]);

  const { data: categoriesRes } = useCategoryControllerGetCategories();

  const { data: animeRes, isLoading } = useAnimeControllerAnimeList({
    page: 1,
    limit: 50,
    sort: sortBy,
    status: statusFilter !== 'ALL' ? toApiAnimeStatus(statusFilter) : undefined,
  });

  const allFetchedAnimes = useMemo(() => {
    const categoryMap = buildCategoryTitleMap(categoriesRes?.data);
    return (animeRes?.data?.items ?? []).map((item) =>
      applyCategoryTitleMap(mapAnimeDtoToDetail(item), categoryMap)
    );
  }, [animeRes, categoriesRes]);

  const formatCounts = useMemo(() => {
    const counts: Record<string, number> = {
      ALL: allFetchedAnimes.length,
      TV: 0,
      MOVIE: 0,
      OVA: 0,
      SPECIAL: 0,
    };
    allFetchedAnimes.forEach((a) => {
      if (counts[a.type] !== undefined) {
        counts[a.type]++;
      }
    });
    return counts;
  }, [allFetchedAnimes]);

  const filteredAnimes = useMemo(() => {
    if (selectedFormat === 'ALL') return allFetchedAnimes;
    return allFetchedAnimes.filter((a) => a.type === selectedFormat);
  }, [allFetchedAnimes, selectedFormat]);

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
    isLoading,
  };
}
