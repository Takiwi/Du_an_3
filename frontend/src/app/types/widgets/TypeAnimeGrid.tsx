'use client';

import React from 'react';
import Link from 'next/link';
import { Box, Typography, Grid } from '@mui/material';
import VideoLibraryIcon from '@mui/icons-material/VideoLibrary';
import { PosterCard } from '@/components/ui';
import { AnimeDetailDto } from '@/contracts/anime.contract';

interface TypeAnimeGridProps {
  items: AnimeDetailDto[];
  formatLabel: string;
}

export function TypeAnimeGrid({ items, formatLabel }: TypeAnimeGridProps) {
  if (items.length === 0) {
    return (
      <Box
        sx={{
          py: 10,
          px: 3,
          textAlign: 'center',
          borderRadius: '12px',
          backgroundColor: '#141414',
          border: '1px dashed #2A2A2A',
        }}
      >
        <VideoLibraryIcon sx={{ fontSize: 64, color: '#4A4A4A', mb: 2 }} />
        <Typography sx={{ fontSize: '1.25rem', fontWeight: 700, color: '#FFFFFF', mb: 1 }}>
          Chưa có anime nào thuộc định dạng &quot;{formatLabel}&quot;
        </Typography>
        <Typography sx={{ fontSize: '0.875rem', color: '#8C8C8C' }}>
          Vui lòng thử chọn định dạng khác để tiếp tục khám phá.
        </Typography>
      </Box>
    );
  }

  return (
    <Grid container spacing={{ xs: 2, sm: 2.5, md: 3 }}>
      {items.map((anime) => (
        <Grid key={anime.id} size={{ xs: 6, sm: 4, md: 3, lg: 2.4, xl: 2 }}>
          <Link
            href={`/anime/${anime.id}`}
            style={{ textDecoration: 'none', display: 'block' }}
          >
            <PosterCard
              id={anime.id}
              title={anime.title}
              imageUrl={anime.posterUrl}
              episodeBadge={
                anime.type === 'MOVIE'
                  ? 'Movie'
                  : anime.totalEpisodes
                  ? `Tập ${anime.totalEpisodes}`
                  : 'Full'
              }
              subBadge={anime.type}
              rating={anime.rating}
              year={anime.year}
            />
          </Link>
        </Grid>
      ))}
    </Grid>
  );
}
