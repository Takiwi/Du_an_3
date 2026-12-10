'use client';

import { useState, useMemo } from 'react';
import { useRatingControllerGetRank } from '@/generated/anime/rating/rating';
import { useAnimeControllerAnimeList } from '@/generated/anime/anime/anime';
import { useCategoryControllerGetCategories } from '@/generated/anime/category/category';
import {
  applyCategoryTitleMap,
  buildCategoryTitleMap,
  mapAnimeDtoToDetail,
} from '@/libs/utils/anime-mapper.util';
import { TopTabType, TopTimeFilter } from '../types/top.types';

export function useTopAnime() {
  const [activeTab, setActiveTab] = useState<TopTabType>('rating');
  const [timeFilter, setTimeFilter] = useState<TopTimeFilter>('all-time');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: categoriesRes } = useCategoryControllerGetCategories();

  const { data: rankRes, isLoading: isLoadingRank } = useRatingControllerGetRank(
    { page: 1, limit: 50 },
    { query: { enabled: activeTab === 'rating' || activeTab === 'trending' } }
  );

  const { data: animeListRes, isLoading: isLoadingList } =
    useAnimeControllerAnimeList(
      {
        page: 1,
        limit: 50,
        sort: activeTab === 'popular' ? 'popular' : 'rating',
        season: activeTab === 'seasonal' ? 'Spring' : undefined,
        year: activeTab === 'seasonal' ? 2026 : undefined,
      },
      { query: { enabled: activeTab === 'popular' || activeTab === 'seasonal' } }
    );

  const rankedAnimes = useMemo(() => {
    const rawItems =
      activeTab === 'popular' || activeTab === 'seasonal'
        ? animeListRes?.data?.items ?? []
        : rankRes?.data?.items ?? [];

    const categoryMap = buildCategoryTitleMap(categoriesRes?.data);
    let list = rawItems.map((item) =>
      applyCategoryTitleMap(mapAnimeDtoToDetail(item), categoryMap)
    );

    if (timeFilter === 'year-2026') {
      list = list.filter((a) => a.year === 2026);
    } else if (timeFilter === 'spring-2026') {
      list = list.filter((a) => a.year === 2026 && a.season === 'SPRING');
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.categories.some((c) => c.toLowerCase().includes(q))
      );
    }

    if (activeTab === 'popular') {
      list.sort((a, b) => b.views - a.views);
    }

    return list.map((item, index) => ({
      ...item,
      calculatedRank: index + 1,
    }));
  }, [activeTab, animeListRes, rankRes, categoriesRes, timeFilter, searchQuery]);

  const top3 = useMemo(() => rankedAnimes.slice(0, 3), [rankedAnimes]);
  const tableList = useMemo(() => rankedAnimes, [rankedAnimes]);

  return {
    activeTab,
    setActiveTab,
    timeFilter,
    setTimeFilter,
    searchQuery,
    setSearchQuery,
    rankedAnimes,
    top3,
    tableList,
    totalCount: rankedAnimes.length,
    isLoading:
      activeTab === 'popular' || activeTab === 'seasonal'
        ? isLoadingList
        : isLoadingRank,
  };
}
