'use client';

import React from 'react';
import { Box, Stack, Button as MuiButton, Typography } from '@mui/material';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import { SeasonName, SEASONS_METADATA, AVAILABLE_YEARS } from '../types/seasons.types';

interface SeasonSelectorProps {
  selectedYear: number;
  onSelectYear: (year: number) => void;
  selectedSeason: SeasonName;
  onSelectSeason: (season: SeasonName) => void;
}

export function SeasonSelector({
  selectedYear,
  onSelectYear,
  selectedSeason,
  onSelectSeason,
}: SeasonSelectorProps) {
  return (
    <Box
      sx={{
        p: 2.5,
        borderRadius: '12px',
        backgroundColor: '#141414',
        border: '1px solid #2A2A2A',
        mb: 4,
      }}
    >
      {/* 1. Year Selector */}
      <Stack
        direction="row"
        spacing={1.5}
        sx={{
          alignItems: 'center',
          mb: 2,
          pb: 2,
          borderBottom: '1px solid #1F1F1F',
          flexWrap: 'wrap',
          gap: 1,
        }}
      >
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mr: 2 }}>
          <CalendarMonthIcon sx={{ color: '#E5232F', fontSize: 20 }} />
          <Typography sx={{ color: '#FFFFFF', fontWeight: 700, fontSize: '0.875rem' }}>
            Năm phát sóng:
          </Typography>
        </Stack>

        {AVAILABLE_YEARS.map((year) => {
          const isSelected = year === selectedYear;
          return (
            <MuiButton
              key={year}
              onClick={() => onSelectYear(year)}
              sx={{
                minWidth: 70,
                height: 34,
                borderRadius: '6px',
                fontSize: '0.8125rem',
                fontWeight: isSelected ? 800 : 500,
                backgroundColor: isSelected ? '#E5232F' : '#1F1F1F',
                color: isSelected ? '#FFFFFF' : '#B3B3B3',
                border: isSelected ? '1px solid #E5232F' : '1px solid #2A2A2A',
                '&:hover': {
                  backgroundColor: isSelected ? '#C41D27' : '#2A2A2A',
                  color: '#FFFFFF',
                },
              }}
            >
              {year}
            </MuiButton>
          );
        })}
      </Stack>

      {/* 2. Season Selector (4 Seasons) */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
          gap: 1.5,
        }}
      >
        {SEASONS_METADATA.map((season) => {
          const isSelected = season.name === selectedSeason;
          return (
            <Box
              key={season.name}
              onClick={() => onSelectSeason(season.name)}
              sx={{
                p: 2,
                borderRadius: '8px',
                cursor: 'pointer',
                backgroundColor: isSelected ? 'rgba(229, 35, 47, 0.12)' : '#1F1F1F',
                border: isSelected ? '1.5px solid #E5232F' : '1px solid #2A2A2A',
                boxShadow: isSelected ? '0 0 16px rgba(229, 35, 47, 0.25)' : 'none',
                transition: 'all 150ms ease',
                '&:hover': {
                  borderColor: isSelected ? '#E5232F' : '#4A4A4A',
                  backgroundColor: isSelected ? 'rgba(229, 35, 47, 0.16)' : '#262626',
                },
              }}
            >
              <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                <Typography sx={{ fontSize: '1.75rem', lineHeight: 1 }}>
                  {season.icon}
                </Typography>
                <Box>
                  <Typography
                    sx={{
                      fontWeight: 700,
                      fontSize: '0.9375rem',
                      color: isSelected ? '#E5232F' : '#FFFFFF',
                    }}
                  >
                    {season.label}
                  </Typography>
                  <Typography sx={{ fontSize: '0.75rem', color: '#8C8C8C' }}>
                    {season.months}
                  </Typography>
                </Box>
              </Stack>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}
