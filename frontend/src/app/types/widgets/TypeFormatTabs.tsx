'use client';

import React from 'react';
import { Box, Typography, Stack } from '@mui/material';
import { AnimeFormatType, FORMATS_METADATA } from '../types/types.types';

interface TypeFormatTabsProps {
  selectedFormat: AnimeFormatType;
  onSelectFormat: (format: AnimeFormatType) => void;
  formatCounts: Record<string, number>;
}

export function TypeFormatTabs({
  selectedFormat,
  onSelectFormat,
  formatCounts,
}: TypeFormatTabsProps) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', md: 'repeat(5, 1fr)' },
        gap: 1.5,
        mb: 4,
      }}
    >
      {FORMATS_METADATA.map((fmt) => {
        const isSelected = fmt.type === selectedFormat;
        const count = formatCounts[fmt.type] || 0;

        return (
          <Box
            key={fmt.type}
            onClick={() => onSelectFormat(fmt.type)}
            sx={{
              p: 2,
              borderRadius: '10px',
              cursor: 'pointer',
              backgroundColor: isSelected ? 'rgba(229, 35, 47, 0.12)' : '#141414',
              border: isSelected ? '1.5px solid #E5232F' : '1px solid #2A2A2A',
              boxShadow: isSelected ? '0 0 16px rgba(229, 35, 47, 0.25)' : 'none',
              transition: 'all 150ms ease',
              '&:hover': {
                borderColor: isSelected ? '#E5232F' : '#4A4A4A',
                backgroundColor: isSelected ? 'rgba(229, 35, 47, 0.16)' : '#1F1F1F',
              },
            }}
          >
            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 0.75 }}>
              <Typography sx={{ fontSize: '1.5rem', lineHeight: 1 }}>{fmt.icon}</Typography>
              <Box sx={{ overflow: 'hidden' }}>
                <Typography
                  sx={{
                    fontWeight: 700,
                    fontSize: '0.9375rem',
                    color: isSelected ? '#E5232F' : '#FFFFFF',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {fmt.label}
                </Typography>
                <Typography sx={{ fontSize: '0.6875rem', color: '#8C8C8C' }}>
                  {count} bộ phim
                </Typography>
              </Box>
            </Stack>
            <Typography
              sx={{
                fontSize: '0.6875rem',
                color: '#6B6B6B',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {fmt.subLabel}
            </Typography>
          </Box>
        );
      })}
    </Box>
  );
}
