'use client';

import { useState, useMemo, useEffect } from 'react';
import { CategoryDto } from '@/contracts/anime.contract';
import { useAnimeControllerAnimeList } from '@/generated/anime/anime/anime';
import { useCategoryControllerGetCategories } from '@/generated/anime/category/category';
import {
  applyCategoryTitleMap,
  buildCategoryTitleMap,
  mapAnimeDtoToDetail,
  mapCategoryDto,
} from '@/libs/utils/anime-mapper.util';
import { GenreSortOption } from '../types/genres.types';

const ALL_GENRE: CategoryDto = { id: 'g-all', name: 'Tất cả', slug: 'all' };

export function useGenreAnime() {
  const [selectedSlug, setSelectedSlug] = useState<string>('all');
  const [sortBy, setSortBy] = useState<GenreSortOption>('popular');
  const [searchKeyword, setSearchKeyword] = useState<string>('');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const cat = new URLSearchParams(window.location.search).get('category');
    if (cat) setSelectedSlug(cat);
  }, []);

  const { data: categoriesRes } = useCategoryControllerGetCategories();

  const genres = useMemo<CategoryDto[]>(() => {
    const apiCategories = (categoriesRes?.data ?? []).map(mapCategoryDto);
    return [ALL_GENRE, ...apiCategories];
  }, [categoriesRes]);

  const selectedGenre = useMemo(() => {
    return (
      genres.find((g) => g.slug.toLowerCase() === selectedSlug.toLowerCase()) ||
      ALL_GENRE
    );
  }, [genres, selectedSlug]);

  const apiSort =
    sortBy === 'rating' ? 'rating' : sortBy === 'latest' ? 'latest' : 'popular';

  const { data: animeRes, isLoading } = useAnimeControllerAnimeList({
    page: 1,
    limit: 50,
    sort: apiSort,
    categories: selectedSlug !== 'all' ? [selectedGenre.name] : undefined,
  });

  const filteredAnimes = useMemo(() => {
    const categoryMap = buildCategoryTitleMap(categoriesRes?.data);
    let list = (animeRes?.data?.items ?? []).map((item) =>
      applyCategoryTitleMap(mapAnimeDtoToDetail(item), categoryMap)
    );

    if (searchKeyword.trim()) {
      const q = searchKeyword.toLowerCase();
      list = list.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.categories.some((c) => c.toLowerCase().includes(q))
      );
    }

    if (sortBy === 'name') {
      list.sort((a, b) => a.title.localeCompare(b.title));
    }

    return list;
  }, [animeRes, categoriesRes, searchKeyword, sortBy]);

  return {
    selectedSlug,
    setSelectedSlug,
    selectedGenre,
    sortBy,
    setSortBy,
    searchKeyword,
    setSearchKeyword,
    genres,
    filteredAnimes,
    totalCount: filteredAnimes.length,
    isLoading,
  };
}
