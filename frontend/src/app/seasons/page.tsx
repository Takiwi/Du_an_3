'use client';

import React from 'react';
import {
  Box,
  Container,
  Typography,
  Stack,
  Chip,
} from '@mui/material';
import LiveTvIcon from '@mui/icons-material/LiveTv';
import Navbar from '@/app/widgets/Navbar/Navbar';
import Footer from '@/app/widgets/Footer/Footer';
import { useSeasonAnime } from './hooks/useSeasonAnime';
import { SeasonSelector } from './widgets/SeasonSelector';
import { SeasonAnimeGrid } from './widgets/SeasonAnimeGrid';
import { SeasonStatusFilter } from './types/seasons.types';

export default function SeasonsPage() {
  const {
    selectedYear,
    setSelectedYear,
    selectedSeason,
    setSelectedSeason,
    statusFilter,
    setStatusFilter,
    currentSeasonMeta,
    seasonalAnimes,
    totalCount,
  } = useSeasonAnime();

  const statusOptions: { value: SeasonStatusFilter; label: string }[] = [
    { value: 'ALL', label: 'Tất cả trạng thái' },
    { value: 'ONGOING', label: 'Đang phát sóng' },
    { value: 'COMPLETED', label: 'Đã hoàn thành' },
    { value: 'UPCOMING', label: 'Sắp chiếu' },
  ];

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#000000', color: '#FFFFFF' }}>
      <Navbar />

      <Container maxWidth="xl" component="main" sx={{ py: 4, px: { xs: 2, md: 4 } }}>
        {/* Page Header */}
        <Box sx={{ mb: 4 }}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 1 }}>
            <LiveTvIcon sx={{ color: '#E5232F', fontSize: '2rem' }} />
            <Typography
              variant="h1"
              sx={{
                fontSize: { xs: '1.75rem', sm: '2.25rem', md: '2.5rem' },
                fontWeight: 800,
                color: '#FFFFFF',
                letterSpacing: '-0.02em',
              }}
            >
              ANIME THEO MÙA PHÁT SÓNG
            </Typography>
          </Stack>
          <Typography sx={{ color: '#8C8C8C', fontSize: '0.9375rem' }}>
            Theo dõi danh sách anime phát sóng theo từng mùa: Mùa Xuân, Mùa Hạ, Mùa Thu, Mùa Đông hàng năm.
          </Typography>
        </Box>

        {/* 1. Year and Season Selector */}
        <SeasonSelector
          selectedYear={selectedYear}
          onSelectYear={setSelectedYear}
          selectedSeason={selectedSeason}
          onSelectSeason={setSelectedSeason}
        />

        {/* 2. Status Filter & Stats Bar */}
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
            Lịch chiếu {currentSeasonMeta.label} {selectedYear}:{' '}
            <strong style={{ color: '#FFFFFF' }}>{totalCount}</strong> bộ anime
          </Typography>

          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 0.5 }}>
            {statusOptions.map((opt) => {
              const isSelected = opt.value === statusFilter;
              return (
                <Chip
                  key={opt.value}
                  label={opt.label}
                  size="small"
                  onClick={() => setStatusFilter(opt.value)}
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
        </Stack>

        {/* 3. Seasonal Anime Grid */}
        <Box sx={{ mb: 6 }}>
          <SeasonAnimeGrid
            items={seasonalAnimes}
            seasonLabel={currentSeasonMeta.label}
            year={selectedYear}
          />
        </Box>
      </Container>

      <Footer />
    </Box>
  );
}
