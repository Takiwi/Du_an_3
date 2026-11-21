'use client';

import { useState, useMemo } from 'react';
import { MOCK_CATALOG_ANIMES } from '@/app/data/anime-catalog.mock';
import { AnimeDetailDto } from '@/contracts/anime.contract';
import { TopTabType, TopTimeFilter } from '../types/top.types';

export function useTopAnime() {
  const [activeTab, setActiveTab] = useState<TopTabType>('rating');
  const [timeFilter, setTimeFilter] = useState<TopTimeFilter>('all-time');
  const [searchQuery, setSearchQuery] = useState('');

  const rankedAnimes = useMemo(() => {
    let list = [...MOCK_CATALOG_ANIMES];

    // Filter by time / season if selected
    if (timeFilter === 'year-2026') {
      list = list.filter((a) => a.year === 2026);
    } else if (timeFilter === 'spring-2026') {
      list = list.filter((a) => a.year === 2026 && a.season === 'SPRING');
    }

    // Filter by internal search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.englishTitle?.toLowerCase().includes(q) ||
          a.japaneseTitle?.toLowerCase().includes(q) ||
          a.categories.some((c) => c.toLowerCase().includes(q))
      );
    }

    // Sort by selected tab
    switch (activeTab) {
      case 'rating':
        list.sort((a, b) => b.rating - a.rating);
        break;
      case 'popular':
        list.sort((a, b) => b.views - a.views);
        break;
      case 'trending':
        list.sort((a, b) => b.ratingCount - a.ratingCount);
        break;
      case 'seasonal':
        list = list.filter((a) => a.season === 'SPRING' && a.year === 2026);
        list.sort((a, b) => b.rating - a.rating);
        break;
    }

    // Assign rank order
    return list.map((item, index) => ({
      ...item,
      calculatedRank: index + 1,
    }));
  }, [activeTab, timeFilter, searchQuery]);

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
  };
}
