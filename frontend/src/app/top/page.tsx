'use client';

import React from 'react';
import {
  Box,
  Container,
  Typography,
  Stack,
  Tabs,
  Tab,
  TextField,
  InputAdornment,
  MenuItem,
  Select,
  FormControl,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import StarIcon from '@mui/icons-material/Star';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import Navbar from '@/app/widgets/Navbar/Navbar';
import Footer from '@/app/widgets/Footer/Footer';
import { useTopAnime } from './hooks/useTopAnime';
import { TopRankPodium } from './widgets/TopRankPodium';
import { TopRankTable } from './widgets/TopRankTable';
import { TopTabType, TopTimeFilter } from './types/top.types';

export default function TopAnimePage() {
  const {
    activeTab,
    setActiveTab,
    timeFilter,
    setTimeFilter,
    searchQuery,
    setSearchQuery,
    top3,
    tableList,
    totalCount,
  } = useTopAnime();

  const handleTabChange = (_: React.SyntheticEvent, newValue: TopTabType) => {
    setActiveTab(newValue);
  };

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#000000', color: '#FFFFFF' }}>
      <Navbar />

      <Container maxWidth="xl" component="main" sx={{ py: 4, px: { xs: 2, md: 4 } }}>
        {/* Page Title & Intro */}
        <Box sx={{ mb: 4 }}>
          <Typography
            variant="h1"
            sx={{
              fontSize: { xs: '1.75rem', sm: '2.25rem', md: '2.5rem' },
              fontWeight: 800,
              color: '#FFFFFF',
              letterSpacing: '-0.02em',
              mb: 1,
            }}
          >
            BẢNG XẾP HẠNG ANIME
          </Typography>
          <Typography sx={{ color: '#8C8C8C', fontSize: '0.9375rem' }}>
            Tổng hợp và xếp hạng anime hay nhất theo lượt bình chọn, đánh giá cộng đồng và độ thịnh hành.
          </Typography>
        </Box>

        {/* Filter Toolbar */}
        <Box
          sx={{
            p: 2,
            mb: 4,
            borderRadius: '12px',
            backgroundColor: '#141414',
            border: '1px solid #2A2A2A',
          }}
        >
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={2}
            sx={{
              alignItems: { xs: 'stretch', md: 'center' },
              justifyContent: 'space-between',
            }}
          >
            {/* Tabs metric */}
            <Tabs
              value={activeTab}
              onChange={handleTabChange}
              variant="scrollable"
              scrollButtons="auto"
              sx={{
                minHeight: 40,
                '& .MuiTabs-indicator': { backgroundColor: '#E5232F', height: 3 },
                '& .MuiTab-root': {
                  color: '#8C8C8C',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  minHeight: 40,
                  py: 0.5,
                  px: 2,
                  '&.Mui-selected': { color: '#E5232F', fontWeight: 700 },
                },
              }}
            >
              <Tab
                icon={<StarIcon sx={{ fontSize: 18 }} />}
                iconPosition="start"
                label="Điểm cao nhất"
                value="rating"
              />
              <Tab
                icon={<VisibilityIcon sx={{ fontSize: 18 }} />}
                iconPosition="start"
                label="Xem nhiều nhất"
                value="popular"
              />
              <Tab
                icon={<TrendingUpIcon sx={{ fontSize: 18 }} />}
                iconPosition="start"
                label="Thịnh hành"
                value="trending"
              />
              <Tab
                icon={<CalendarMonthIcon sx={{ fontSize: 18 }} />}
                iconPosition="start"
                label="Mùa Xuân 2026"
                value="seasonal"
              />
            </Tabs>

            {/* Time Filter & Search within Top */}
            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
              <FormControl size="small" sx={{ minWidth: 140 }}>
                <Select
                  value={timeFilter}
                  onChange={(e) => setTimeFilter(e.target.value as TopTimeFilter)}
                  sx={{
                    height: 38,
                    fontSize: '0.8125rem',
                    backgroundColor: '#1F1F1F',
                    color: '#FFFFFF',
                    border: '1px solid #2A2A2A',
                    borderRadius: '6px',
                  }}
                >
                  <MenuItem value="all-time">Mọi thời đại</MenuItem>
                  <MenuItem value="year-2026">Năm 2026</MenuItem>
                  <MenuItem value="spring-2026">Mùa Xuân 2026</MenuItem>
                </Select>
              </FormControl>

              <TextField
                size="small"
                placeholder="Lọc trong top..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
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
                    backgroundColor: '#1F1F1F',
                    border: '1px solid #2A2A2A',
                    borderRadius: '6px',
                  },
                }}
              />
            </Stack>
          </Stack>
        </Box>

        {/* 1. Spotlight Top 3 Podium */}
        <TopRankPodium top3={top3} />

        {/* 2. Full Leaderboard Table */}
        <Box sx={{ mb: 6 }}>
          <Typography
            variant="h2"
            sx={{
              fontSize: { xs: '1.25rem', md: '1.5rem' },
              fontWeight: 700,
              color: '#FFFFFF',
              mb: 2,
            }}
          >
            Danh Sách Xếp Hạng Đầy Đủ ({totalCount})
          </Typography>
          <TopRankTable items={tableList} />
        </Box>
      </Container>

      <Footer />
    </Box>
  );
}
