'use client';

import React, { Suspense } from 'react';
import { Box, Container, CircularProgress } from '@mui/material';
import Navbar from '@/app/widgets/Navbar/Navbar';
import Footer from '@/app/widgets/Footer/Footer';
import { useAnimeSearch } from './hooks/useAnimeSearch';
import { SearchHeader } from './widgets/SearchHeader';
import { SearchFiltersBar } from './widgets/SearchFiltersBar';
import { SearchResultsGrid } from './widgets/SearchResultsGrid';

function SearchPageContent() {
  const {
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
    totalCount,
    genres,
  } = useAnimeSearch();

  const handleResetSearch = () => {
    setQuery('');
    setSelectedGenre('ALL');
    setSelectedType('ALL');
    setSelectedStatus('ALL');
    setSortBy('relevance');
    handleSearchSubmit('');
  };

  return (
    <Container maxWidth="xl" component="main" sx={{ py: 4, px: { xs: 2, md: 4 } }}>
      {/* 1. Search Header with Input & Popular Suggestions */}
      <SearchHeader
        query={query}
        onSearch={handleSearchSubmit}
        totalCount={totalCount}
      />

      {/* 2. Filter Toolbar (Genre, Format, Status, Sort, View Mode) */}
      <SearchFiltersBar
        genres={genres}
        selectedGenre={selectedGenre}
        onSelectGenre={setSelectedGenre}
        selectedType={selectedType}
        onSelectType={setSelectedType}
        selectedStatus={selectedStatus}
        onSelectStatus={setSelectedStatus}
        sortBy={sortBy}
        onSelectSort={setSortBy}
        viewMode={viewMode}
        onToggleViewMode={setViewMode}
      />

      {/* 3. Search Results Grid / List */}
      <Box sx={{ mb: 6 }}>
        <SearchResultsGrid
          items={results}
          query={query}
          viewMode={viewMode}
          onResetSearch={handleResetSearch}
        />
      </Box>
    </Container>
  );
}

export default function SearchPage() {
  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#000000', color: '#FFFFFF' }}>
      <Navbar />
      <Suspense
        fallback={
          <Box
            sx={{
              minHeight: '60vh',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <CircularProgress sx={{ color: '#E5232F' }} />
          </Box>
        }
      >
        <SearchPageContent />
      </Suspense>
      <Footer />
    </Box>
  );
}
