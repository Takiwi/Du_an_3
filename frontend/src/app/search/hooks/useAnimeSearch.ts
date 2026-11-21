'use client';

import { useState, useMemo, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { MOCK_CATALOG_ANIMES, MOCK_GENRES } from '@/app/data/anime-catalog.mock';
import { AnimeDetailDto } from '@/contracts/anime.contract';
import { SearchViewMode } from '../types/search.types';

export function useAnimeSearch() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialQuery = searchParams.get('q') || '';
  const initialGenre = searchParams.get('genre') || 'ALL';
  const initialType = searchParams.get('type') || 'ALL';

  const [query, setQuery] = useState(initialQuery);
  const [selectedGenre, setSelectedGenre] = useState<string>(initialGenre);
  const [selectedType, setSelectedType] = useState<string>(initialType);
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'relevance' | 'rating' | 'popular' | 'latest'>('relevance');
  const [viewMode, setViewMode] = useState<SearchViewMode>('grid');

  // Sync with URL query parameter changes
  useEffect(() => {
    const q = searchParams.get('q') || '';
    setQuery(q);
  }, [searchParams]);

  const handleSearchSubmit = (searchTerm: string) => {
    setQuery(searchTerm);
    const params = new URLSearchParams();
    if (searchTerm.trim()) params.set('q', searchTerm.trim());
    if (selectedGenre !== 'ALL') params.set('genre', selectedGenre);
    if (selectedType !== 'ALL') params.set('type', selectedType);
    router.push(`/search?${params.toString()}`);
  };

  const results = useMemo(() => {
    let list = [...MOCK_CATALOG_ANIMES];
    const q = query.trim().toLowerCase();

    // 1. Text Search matching title, english, japanese, studio, author, categories, description
    if (q) {
      list = list.filter((anime) => {
        const titleMatch = anime.title.toLowerCase().includes(q);
        const enMatch = anime.englishTitle?.toLowerCase().includes(q);
        const jpMatch = anime.japaneseTitle?.toLowerCase().includes(q);
        const studioMatch = anime.studios.some((s) => s.toLowerCase().includes(q));
        const authorMatch = anime.authors.some((a) => a.toLowerCase().includes(q));
        const categoryMatch = anime.categories.some((c) => c.toLowerCase().includes(q));
        const descMatch = anime.description.toLowerCase().includes(q);

        return (
          titleMatch ||
          enMatch ||
          jpMatch ||
          studioMatch ||
          authorMatch ||
          categoryMatch ||
          descMatch
        );
      });
    }

    // 2. Genre filter
    if (selectedGenre !== 'ALL') {
      list = list.filter((anime) =>
        anime.categories.some((c) => c.toLowerCase() === selectedGenre.toLowerCase())
      );
    }

    // 3. Format type filter
    if (selectedType !== 'ALL') {
      list = list.filter((anime) => anime.type === selectedType);
    }

    // 4. Status filter
    if (selectedStatus !== 'ALL') {
      list = list.filter((anime) => anime.status === selectedStatus);
    }

    // 5. Sort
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
      case 'relevance':
      default:
        if (q) {
          list.sort((a, b) => {
            const aStartsWith = a.title.toLowerCase().startsWith(q) ? 1 : 0;
            const bStartsWith = b.title.toLowerCase().startsWith(q) ? 1 : 0;
            return bStartsWith - aStartsWith || b.rating - a.rating;
          });
        }
        break;
    }

    return list;
  }, [query, selectedGenre, selectedType, selectedStatus, sortBy]);

  return {
    query,
    setQuery,
    selectedGenre,
    setSelectedGenre,
    selectedType,
    setSelectedType,
    selectedStatus,
    setSelectedStatus,
    sortBy,
    setSortBy,
    viewMode,
    setViewMode,
    handleSearchSubmit,
    results,
    totalCount: results.length,
    genres: MOCK_GENRES,
  };
}
