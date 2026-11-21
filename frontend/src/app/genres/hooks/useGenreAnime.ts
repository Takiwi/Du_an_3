'use client';

import { useState, useMemo } from 'react';
import { MOCK_CATALOG_ANIMES, MOCK_GENRES } from '@/app/data/anime-catalog.mock';
import { GenreSortOption } from '../types/genres.types';

export function useGenreAnime() {
  const [selectedSlug, setSelectedSlug] = useState<string>('all');
  const [sortBy, setSortBy] = useState<GenreSortOption>('popular');
  const [searchKeyword, setSearchKeyword] = useState<string>('');

  const selectedGenre = useMemo(() => {
    return MOCK_GENRES.find((g) => g.slug === selectedSlug) || MOCK_GENRES[0];
  }, [selectedSlug]);

  const filteredAnimes = useMemo(() => {
    let list = [...MOCK_CATALOG_ANIMES];

    // Filter by genre
    if (selectedSlug !== 'all') {
      const genreName = selectedGenre.name.toLowerCase();
      list = list.filter((anime) =>
        anime.categories.some(
          (c) =>
            c.toLowerCase() === genreName ||
            c.toLowerCase().includes(selectedSlug)
        )
      );
    }

    // Filter by search keyword
    if (searchKeyword.trim()) {
      const q = searchKeyword.toLowerCase();
      list = list.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.categories.some((c) => c.toLowerCase().includes(q))
      );
    }

    // Sort
    switch (sortBy) {
      case 'rating':
        list.sort((a, b) => b.rating - a.rating);
        break;
      case 'popular':
        list.sort((a, b) => b.views - a.views);
        break;
      case 'latest':
        list.sort((a, b) => b.year - a.year || (b.releaseDate || '').localeCompare(a.releaseDate || ''));
        break;
      case 'name':
        list.sort((a, b) => a.title.localeCompare(b.title));
        break;
    }

    return list;
  }, [selectedSlug, selectedGenre, searchKeyword, sortBy]);

  return {
    selectedSlug,
    setSelectedSlug,
    selectedGenre,
    sortBy,
    setSortBy,
    searchKeyword,
    setSearchKeyword,
    genres: MOCK_GENRES,
    filteredAnimes,
    totalCount: filteredAnimes.length,
  };
}
