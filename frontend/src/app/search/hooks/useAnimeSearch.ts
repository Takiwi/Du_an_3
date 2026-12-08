'use client';

import { useState, useMemo, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useAnimeSearchControllerSearch } from '@/generated/search/search/search';
import { useCategoryControllerGetCategories } from '@/generated/anime/category/category';
import {
  mapAnimeDtoToDetail,
  mapCategoryDto,
  toApiAnimeStatus,
  toApiSearchType,
} from '@/libs/utils/anime-mapper.util';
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

  const apiSort =
    sortBy === 'rating'
      ? 'rating'
      : sortBy === 'popular'
        ? 'popular'
        : sortBy === 'latest'
          ? 'newest'
          : undefined;

  const { data: searchRes, isLoading } = useAnimeSearchControllerSearch({
    title: query.trim() || undefined,
    categories: selectedGenre !== 'ALL' ? [selectedGenre] : undefined,
    type: selectedType !== 'ALL' ? toApiSearchType(selectedType) : undefined,
    status:
      selectedStatus !== 'ALL' ? toApiAnimeStatus(selectedStatus) : undefined,
    sort: apiSort,
    page: 1,
    limit: 50,
  });

  const { data: categoriesRes } = useCategoryControllerGetCategories();

  const genres = useMemo(
    () => (categoriesRes?.data ?? []).map(mapCategoryDto),
    [categoriesRes]
  );

  const results = useMemo(
    () => (searchRes?.data?.items ?? []).map(mapAnimeDtoToDetail),
    [searchRes]
  );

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
    totalCount: searchRes?.data?.pagination?.total ?? results.length,
    genres,
    isLoading,
  };
}
