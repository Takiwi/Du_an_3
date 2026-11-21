'use client';

import React from 'react';
import { Box, Chip } from '@mui/material';
import { CategoryDto } from '@/contracts/anime.contract';

interface GenreFilterBarProps {
  genres: CategoryDto[];
  selectedSlug: string;
  onSelectGenre: (slug: string) => void;
}

export function GenreFilterBar({
  genres,
  selectedSlug,
  onSelectGenre,
}: GenreFilterBarProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 1.25,
        p: 2,
        borderRadius: '12px',
        backgroundColor: '#141414',
        border: '1px solid #2A2A2A',
        mb: 4,
      }}
    >
      {genres.map((genre) => {
        const isSelected = genre.slug === selectedSlug;
        return (
          <Chip
            key={genre.id}
            label={
              genre.animeCount
                ? `${genre.name} (${genre.animeCount})`
                : genre.name
            }
            onClick={() => onSelectGenre(genre.slug)}
            sx={{
              height: 36,
              px: 1,
              fontSize: '0.8125rem',
              fontWeight: isSelected ? 700 : 500,
              backgroundColor: isSelected ? '#E5232F' : '#1F1F1F',
              color: isSelected ? '#FFFFFF' : '#B3B3B3',
              border: isSelected
                ? '1px solid #E5232F'
                : '1px solid #2A2A2A',
              boxShadow: isSelected
                ? '0 0 12px rgba(229, 35, 47, 0.4)'
                : 'none',
              cursor: 'pointer',
              transition: 'all 150ms ease',
              '&:hover': {
                backgroundColor: isSelected ? '#C41D27' : '#2A2A2A',
                color: '#FFFFFF',
              },
            }}
          />
        );
      })}
    </Box>
  );
}
