'use client';

import { useState, useMemo } from 'react';
import { MOCK_CATALOG_ANIMES } from '@/app/data/anime-catalog.mock';
import { SeasonName, SeasonStatusFilter, SEASONS_METADATA } from '../types/seasons.types';

export function useSeasonAnime() {
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [selectedSeason, setSelectedSeason] = useState<SeasonName>('SPRING');
  const [statusFilter, setStatusFilter] = useState<SeasonStatusFilter>('ALL');

  const currentSeasonMeta = useMemo(() => {
    return SEASONS_METADATA.find((s) => s.name === selectedSeason) || SEASONS_METADATA[1];
  }, [selectedSeason]);

  const seasonalAnimes = useMemo(() => {
    return MOCK_CATALOG_ANIMES.filter((anime) => {
      const matchYear = anime.year === selectedYear;
      const matchSeason = anime.season === selectedSeason;
      const matchStatus = statusFilter === 'ALL' || anime.status === statusFilter;
      return matchYear && matchSeason && matchStatus;
    });
  }, [selectedYear, selectedSeason, statusFilter]);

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
  };
}
