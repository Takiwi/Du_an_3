'use client';

import { useState, useMemo } from 'react';
import { useAnimeControllerAnimeList } from '@/generated/anime/anime/anime';
import { useCategoryControllerGetCategories } from '@/generated/anime/category/category';
import {
  applyCategoryTitleMap,
  buildCategoryTitleMap,
  mapAnimeDtoToDetail,
  toApiAnimeStatus,
  toApiSeason,
} from '@/libs/utils/anime-mapper.util';
import { SeasonName, SeasonStatusFilter, SEASONS_METADATA } from '../types/seasons.types';

export function useSeasonAnime() {
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [selectedSeason, setSelectedSeason] = useState<SeasonName>('SPRING');
  const [statusFilter, setStatusFilter] = useState<SeasonStatusFilter>('ALL');

  const currentSeasonMeta = useMemo(() => {
    return SEASONS_METADATA.find((s) => s.name === selectedSeason) || SEASONS_METADATA[1];
  }, [selectedSeason]);

  const { data: categoriesRes } = useCategoryControllerGetCategories();

  const { data: animeRes, isLoading } = useAnimeControllerAnimeList({
    page: 1,
    limit: 50,
    year: selectedYear,
    season: toApiSeason(selectedSeason),
    status: statusFilter !== 'ALL' ? toApiAnimeStatus(statusFilter) : undefined,
  });

  const seasonalAnimes = useMemo(() => {
    const categoryMap = buildCategoryTitleMap(categoriesRes?.data);
    return (animeRes?.data?.items ?? []).map((item) =>
      applyCategoryTitleMap(mapAnimeDtoToDetail(item), categoryMap)
    );
  }, [animeRes, categoriesRes]);

  return {
    selectedYear,
    setSelectedYear,
    selectedSeason,
    setSelectedSeason,
    statusFilter,
    setStatusFilter,
    currentSeasonMeta,
    seasonalAnimes,
    totalCount: seasonalAnimes.length,
    isLoading,
  };
}
