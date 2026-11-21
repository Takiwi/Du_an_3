'use client';

import React from 'react';
import {
  Box,
  Container,
  Typography,
  Stack,
  FormControl,
  Select,
  MenuItem,
  TextField,
  InputAdornment,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import CategoryIcon from '@mui/icons-material/Category';
import Navbar from '@/app/widgets/Navbar/Navbar';
import Footer from '@/app/widgets/Footer/Footer';
import { useGenreAnime } from './hooks/useGenreAnime';
import { GenreFilterBar } from './widgets/GenreFilterBar';
import { GenreAnimeGrid } from './widgets/GenreAnimeGrid';
import { GenreSortOption } from './types/genres.types';

export default function GenresPage() {
  const {
    selectedSlug,
    setSelectedSlug,
    selectedGenre,
    sortBy,
    setSortBy,
    searchKeyword,
    setSearchKeyword,
    genres,
    filteredAnimes,
    totalCount,
  } = useGenreAnime();

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#000000', color: '#FFFFFF' }}>
      <Navbar />

      <Container maxWidth="xl" component="main" sx={{ py: 4, px: { xs: 2, md: 4 } }}>
        {/* Page Title & Header */}
        <Box sx={{ mb: 4 }}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 1 }}>
            <CategoryIcon sx={{ color: '#E5232F', fontSize: '2rem' }} />
            <Typography
              variant="h1"
              sx={{
                fontSize: { xs: '1.75rem', sm: '2.25rem', md: '2.5rem' },
                fontWeight: 800,
                color: '#FFFFFF',
                letterSpacing: '-0.02em',
              }}
            >
              THỂ LOẠI ANIME
            </Typography>
          </Stack>
          <Typography sx={{ color: '#8C8C8C', fontSize: '0.9375rem' }}>
            Khám phá kho anime đa dạng theo từng thể loại yêu thích: Romance, Action, Isekai, Shounen, Fantasy...
          </Typography>
        </Box>

        {/* 1. Genre Chips Filter Bar */}
        <GenreFilterBar
          genres={genres}
          selectedSlug={selectedSlug}
          onSelectGenre={setSelectedSlug}
        />

        {/* 2. Controls Row: Count + Sort + Filter Input */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          sx={{
            alignItems: { xs: 'stretch', sm: 'center' },
            justifyContent: 'space-between',
            mb: 3,
          }}
        >
          <Typography sx={{ color: '#B3B3B3', fontSize: '0.9375rem' }}>
            Đang hiển thị{' '}
            <strong style={{ color: '#FFFFFF' }}>{totalCount}</strong> bộ anime thuộc thể loại{' '}
            <strong style={{ color: '#E5232F' }}>&quot;{selectedGenre.name}&quot;</strong>
          </Typography>

          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <TextField
              size="small"
              placeholder="Lọc tên anime..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ color: '#8C8C8C', fontSize: 18 }} />
                    </InputAdornment>
                  ),
                },
              }}
              sx={{
                width: { xs: '100%', sm: 180 },
                '& .MuiOutlinedInput-root': {
                  height: 38,
                  fontSize: '0.8125rem',
                  backgroundColor: '#141414',
                  border: '1px solid #2A2A2A',
                  borderRadius: '6px',
                },
              }}
            />

            <FormControl size="small" sx={{ minWidth: 150 }}>
              <Select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as GenreSortOption)}
                sx={{
                  height: 38,
                  fontSize: '0.8125rem',
                  backgroundColor: '#141414',
                  color: '#FFFFFF',
                  border: '1px solid #2A2A2A',
                  borderRadius: '6px',
                }}
              >
                <MenuItem value="popular">Lượt xem nhiều nhất</MenuItem>
                <MenuItem value="rating">Điểm đánh giá cao</MenuItem>
                <MenuItem value="latest">Mới cập nhật</MenuItem>
                <MenuItem value="name">Tên A-Z</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </Stack>

        {/* 3. Anime Poster Grid */}
        <Box sx={{ mb: 6 }}>
          <GenreAnimeGrid
            items={filteredAnimes}
            genreName={selectedGenre.name}
          />
        </Box>
      </Container>

      <Footer />
    </Box>
  );
}
