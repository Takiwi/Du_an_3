'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Box, Typography, Grid, Stack, Chip, Button as MuiButton } from '@mui/material';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import StarIcon from '@mui/icons-material/Star';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { PosterCard } from '@/components/ui';
import { AnimeDetailDto } from '@/contracts/anime.contract';
import { SearchViewMode } from '../types/search.types';

interface SearchResultsGridProps {
  items: AnimeDetailDto[];
  query: string;
  viewMode: SearchViewMode;
  onResetSearch: () => void;
}

export function SearchResultsGrid({
  items,
  query,
  viewMode,
  onResetSearch,
}: SearchResultsGridProps) {
  if (items.length === 0) {
    return (
      <Box
        sx={{
          py: 8,
          px: 3,
          textAlign: 'center',
          borderRadius: '12px',
          backgroundColor: '#141414',
          border: '1px dashed #2A2A2A',
        }}
      >
        <SearchOffIcon sx={{ fontSize: 64, color: '#4A4A4A', mb: 2 }} />
        <Typography sx={{ fontSize: '1.25rem', fontWeight: 700, color: '#FFFFFF', mb: 1 }}>
          Không tìm thấy anime nào phù hợp
        </Typography>
        <Typography sx={{ fontSize: '0.875rem', color: '#8C8C8C', mb: 3, maxWidth: 520, mx: 'auto' }}>
          {query
            ? `Rất tiếc, chúng tôi không tìm thấy kết quả nào cho "${query}". Hãy thử kiểm tra lại chính tả hoặc tìm theo từ khóa thể loại, nhân vật khác.`
            : 'Vui lòng nhập từ khóa tìm kiếm hoặc chọn bộ lọc để xem các anime phù hợp.'}
        </Typography>
        <MuiButton
          onClick={onResetSearch}
          sx={{
            px: 3,
            py: 1,
            backgroundColor: '#1F1F1F',
            color: '#FFFFFF',
            borderRadius: '6px',
            border: '1px solid #2A2A2A',
            fontSize: '0.8125rem',
            fontWeight: 600,
            '&:hover': {
              backgroundColor: '#2A2A2A',
              borderColor: '#E5232F',
            },
          }}
        >
          Xóa bộ lọc & Xem tất cả anime
        </MuiButton>
      </Box>
    );
  }

  // 1. Grid View (Poster Cards 2:3)
  if (viewMode === 'grid') {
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

  // 2. List View (Detailed Horizontal Cards)
  return (
    <Stack spacing={2}>
      {items.map((anime) => (
        <Box
          key={anime.id}
          sx={{
            display: 'flex',
            borderRadius: '12px',
            backgroundColor: '#141414',
            border: '1px solid #2A2A2A',
            overflow: 'hidden',
            transition: 'border-color 150ms ease, transform 150ms ease',
            '&:hover': {
              borderColor: '#4A4A4A',
              transform: 'translateY(-2px)',
            },
          }}
        >
          {/* Poster 2:3 */}
          <Box
            component={Link}
            href={`/anime/${anime.id}`}
            sx={{
              position: 'relative',
              width: { xs: 110, sm: 140 },
              minHeight: { xs: 165, sm: 210 },
              flexShrink: 0,
              backgroundColor: '#0A0A0A',
            }}
          >
            <Image
              src={anime.posterUrl}
              alt={anime.title}
              fill
              style={{ objectFit: 'cover' }}
            />
            <Box
              sx={{
                position: 'absolute',
                top: 6,
                left: 6,
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                backdropFilter: 'blur(4px)',
                px: 0.75,
                py: 0.25,
                borderRadius: '4px',
                display: 'flex',
                alignItems: 'center',
                gap: 0.25,
              }}
            >
              <StarIcon sx={{ color: '#F5A623', fontSize: 13 }} />
              <Typography sx={{ color: '#FFFFFF', fontWeight: 800, fontSize: '0.75rem' }}>
                {anime.rating.toFixed(1)}
              </Typography>
            </Box>
          </Box>

          {/* Details */}
          <Box sx={{ p: 2, flex: 1, display: 'flex', flexDirection: 'column' }}>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 0.75 }}>
              <Chip
                label={anime.type}
                size="small"
                sx={{
                  height: 20,
                  fontSize: '0.6875rem',
                  fontWeight: 700,
                  backgroundColor: '#1F1F1F',
                  color: '#E5232F',
                  border: '1px solid rgba(229, 35, 47, 0.3)',
                }}
              />
              <Typography sx={{ fontSize: '0.75rem', color: '#8C8C8C' }}>
                {anime.studios[0]} • {anime.season} {anime.year} • {anime.totalEpisodes ? `${anime.totalEpisodes} tập` : 'Full'}
              </Typography>
            </Stack>

            <Typography
              component={Link}
              href={`/anime/${anime.id}`}
              sx={{
                fontWeight: 700,
                fontSize: { xs: '0.9375rem', sm: '1.0625rem' },
                color: '#FFFFFF',
                lineHeight: 1.3,
                mb: 0.5,
                textDecoration: 'none',
                '&:hover': { color: '#E5232F' },
              }}
            >
              {anime.title}
            </Typography>

            {anime.japaneseTitle && (
              <Typography sx={{ fontSize: '0.75rem', color: '#6B6B6B', mb: 1 }}>
                {anime.japaneseTitle}
              </Typography>
            )}

            <Typography
              sx={{
                fontSize: '0.8125rem',
                color: '#B3B3B3',
                lineHeight: 1.4,
                mb: 1.5,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
              }}
            >
              {anime.description}
            </Typography>

            {/* Categories */}
            <Stack direction="row" spacing={0.5} sx={{ mb: 'auto', flexWrap: 'wrap', gap: 0.5 }}>
              {anime.categories.map((c) => (
                <Chip
                  key={c}
                  label={c}
                  size="small"
                  sx={{
                    height: 20,
                    fontSize: '0.6875rem',
                    backgroundColor: '#1F1F1F',
                    color: '#B3B3B3',
                    border: '1px solid #2A2A2A',
                  }}
                />
              ))}
            </Stack>

            {/* Actions */}
            <Stack direction="row" spacing={1} sx={{ mt: 2, alignItems: 'center' }}>
              <Link href={`/watch/${anime.id}/1`} style={{ textDecoration: 'none' }}>
                <Box
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.5,
                    px: 1.5,
                    py: 0.5,
                    borderRadius: '6px',
                    backgroundColor: '#E5232F',
                    color: '#FFFFFF',
                    fontSize: '0.8125rem',
                    fontWeight: 700,
                    '&:hover': { backgroundColor: '#C41D27' },
                  }}
                >
                  <PlayArrowIcon sx={{ fontSize: 16 }} />
                  Xem ngay
                </Box>
              </Link>
              <Link href={`/anime/${anime.id}`} style={{ textDecoration: 'none' }}>
                <Box
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.5,
                    px: 1.5,
                    py: 0.5,
                    borderRadius: '6px',
                    backgroundColor: '#1F1F1F',
                    color: '#B3B3B3',
                    border: '1px solid #2A2A2A',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    '&:hover': { color: '#FFFFFF', borderColor: '#4A4A4A' },
                  }}
                >
                  <InfoOutlinedIcon sx={{ fontSize: 16 }} />
                  Chi tiết
                </Box>
              </Link>
            </Stack>
          </Box>
        </Box>
      ))}
    </Stack>
  );
}
