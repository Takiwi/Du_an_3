'use client';

import React from 'react';
import Link from 'next/link';
import { Box, Typography, Grid } from '@mui/material';
import MovieFilterIcon from '@mui/icons-material/MovieFilter';
import { PosterCard } from '@/components/ui';
import { AnimeDetailDto } from '@/contracts/anime.contract';

interface GenreAnimeGridProps {
  items: AnimeDetailDto[];
  genreName: string;
}

export function GenreAnimeGrid({ items, genreName }: GenreAnimeGridProps) {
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
        <MovieFilterIcon sx={{ fontSize: 64, color: '#4A4A4A', mb: 2 }} />
        <Typography sx={{ fontSize: '1.25rem', fontWeight: 700, color: '#FFFFFF', mb: 1 }}>
          Chưa có anime nào thuộc thể loại &quot;{genreName}&quot;
        </Typography>
        <Typography sx={{ fontSize: '0.875rem', color: '#8C8C8C' }}>
          Vui lòng thử chọn thể loại khác hoặc quay lại sau.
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
              episodeBadge={anime.totalEpisodes ? `Tập ${anime.totalEpisodes}` : 'Full'}
              subBadge="Vietsub"
              rating={anime.rating}
              year={anime.year}
            />
          </Link>
        </Grid>
      ))}
    </Grid>
  );
}
