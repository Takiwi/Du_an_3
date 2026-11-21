'use client';

import React from 'react';
import {
  Box,
  Container,
  Typography,
  Stack,
  Chip,
  FormControl,
  Select,
  MenuItem,
} from '@mui/material';
import MovieIcon from '@mui/icons-material/Movie';
import Navbar from '@/app/widgets/Navbar/Navbar';
import Footer from '@/app/widgets/Footer/Footer';
import { useTypeAnime } from './hooks/useTypeAnime';
import { TypeFormatTabs } from './widgets/TypeFormatTabs';
import { TypeAnimeGrid } from './widgets/TypeAnimeGrid';

export default function TypesPage() {
  const {
    selectedFormat,
    setSelectedFormat,
    statusFilter,
    setStatusFilter,
    sortBy,
    setSortBy,
    currentFormatMeta,
    formatCounts,
    filteredAnimes,
    totalCount,
  } = useTypeAnime();

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#000000', color: '#FFFFFF' }}>
      <Navbar />

      <Container maxWidth="xl" component="main" sx={{ py: 4, px: { xs: 2, md: 4 } }}>
        {/* Page Header */}
        <Box sx={{ mb: 4 }}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 1 }}>
            <MovieIcon sx={{ color: '#E5232F', fontSize: '2rem' }} />
            <Typography
              variant="h1"
              sx={{
                fontSize: { xs: '1.75rem', sm: '2.25rem', md: '2.5rem' },
                fontWeight: 800,
                color: '#FFFFFF',
                letterSpacing: '-0.02em',
              }}
            >
              ĐỊNH DẠNG & PHÂN LOẠI ANIME
            </Typography>
          </Stack>
          <Typography sx={{ color: '#8C8C8C', fontSize: '0.9375rem' }}>
            Lựa chọn xem theo định dạng: TV Series dài tập, Phim điện ảnh Movie chiếu rạp, OVA hay các tập Special.
          </Typography>
        </Box>

        {/* 1. Format Selector Cards */}
        <TypeFormatTabs
          selectedFormat={selectedFormat}
          onSelectFormat={setSelectedFormat}
          formatCounts={formatCounts}
        />

        {/* 2. Controls Row: Count + Status chips + Sort */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          sx={{
            alignItems: { xs: 'flex-start', sm: 'center' },
            justifyContent: 'space-between',
            mb: 3,
          }}
        >
          <Typography sx={{ color: '#B3B3B3', fontSize: '0.9375rem' }}>
            Đang hiển thị{' '}
            <strong style={{ color: '#FFFFFF' }}>{totalCount}</strong> tác phẩm định dạng{' '}
            <strong style={{ color: '#E5232F' }}>&quot;{currentFormatMeta.label}&quot;</strong>
          </Typography>

          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
            {/* Status Filter */}
            <Stack direction="row" spacing={0.75}>
              {(['ALL', 'ONGOING', 'COMPLETED'] as const).map((st) => {
                const label = st === 'ALL' ? 'Tất cả' : st === 'ONGOING' ? 'Đang chiếu' : 'Trọn bộ';
                const isSelected = statusFilter === st;
                return (
                  <Chip
                    key={st}
                    label={label}
                    size="small"
                    onClick={() => setStatusFilter(st)}
                    sx={{
                      height: 32,
                      fontSize: '0.75rem',
                      fontWeight: isSelected ? 700 : 500,
                      backgroundColor: isSelected ? '#E5232F' : '#141414',
                      color: isSelected ? '#FFFFFF' : '#B3B3B3',
                      border: isSelected ? '1px solid #E5232F' : '1px solid #2A2A2A',
                      cursor: 'pointer',
                      '&:hover': {
                        backgroundColor: isSelected ? '#C41D27' : '#1F1F1F',
                        color: '#FFFFFF',
                      },
                    }}
                  />
                );
              })}
            </Stack>

            {/* Sort Dropdown */}
            <FormControl size="small" sx={{ minWidth: 140 }}>
              <Select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'rating' | 'popular' | 'latest')}
                sx={{
                  height: 32,
                  fontSize: '0.75rem',
                  backgroundColor: '#141414',
                  color: '#FFFFFF',
                  border: '1px solid #2A2A2A',
                  borderRadius: '6px',
                }}
              >
                <MenuItem value="popular">Lượt xem nhiều</MenuItem>
                <MenuItem value="rating">Điểm đánh giá</MenuItem>
                <MenuItem value="latest">Năm phát hành</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </Stack>

        {/* 3. Anime Grid */}
        <Box sx={{ mb: 6 }}>
          <TypeAnimeGrid
            items={filteredAnimes}
            formatLabel={currentFormatMeta.label}
          />
        </Box>
      </Container>

      <Footer />
    </Box>
  );
}
