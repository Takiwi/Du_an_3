'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Box, Typography, Stack, Chip, Grid } from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import { AnimeDetailDto } from '@/contracts/anime.contract';

interface SeasonAnimeGridProps {
  items: AnimeDetailDto[];
  seasonLabel: string;
  year: number;
}

export function SeasonAnimeGrid({ items, seasonLabel, year }: SeasonAnimeGridProps) {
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
        <EventAvailableIcon sx={{ fontSize: 64, color: '#4A4A4A', mb: 2 }} />
        <Typography sx={{ fontSize: '1.25rem', fontWeight: 700, color: '#FFFFFF', mb: 1 }}>
          Chưa có lịch phát sóng cho {seasonLabel} {year}
        </Typography>
        <Typography sx={{ fontSize: '0.875rem', color: '#8C8C8C' }}>
          Danh sách anime mùa này đang được cập nhật liên tục từ các nhà đài Nhật Bản.
        </Typography>
      </Box>
    );
  }

  const getStatusColor = (status: AnimeDetailDto['status']) => {
    switch (status) {
      case 'ONGOING':
        return { label: 'Đang chiếu', bg: 'rgba(46, 204, 113, 0.15)', text: '#2ECC71', border: 'rgba(46, 204, 113, 0.3)' };
      case 'COMPLETED':
        return { label: 'Trọn bộ', bg: 'rgba(52, 152, 219, 0.15)', text: '#3498DB', border: 'rgba(52, 152, 219, 0.3)' };
      case 'UPCOMING':
        return { label: 'Sắp chiếu', bg: 'rgba(241, 196, 15, 0.15)', text: '#F1C40F', border: 'rgba(241, 196, 15, 0.3)' };
    }
  };

  return (
    <Grid container spacing={3}>
      {items.map((anime) => {
        const statusConfig = getStatusColor(anime.status);
        return (
          <Grid key={anime.id} size={{ xs: 12, md: 6 }}>
            <Box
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
                  width: { xs: 120, sm: 150 },
                  minHeight: { xs: 180, sm: 220 },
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
                {/* Status + Type */}
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1 }}>
                  <Box
                    sx={{
                      px: 1,
                      py: 0.25,
                      borderRadius: '4px',
                      fontSize: '0.6875rem',
                      fontWeight: 700,
                      backgroundColor: statusConfig.bg,
                      color: statusConfig.text,
                      border: `1px solid ${statusConfig.border}`,
                    }}
                  >
                    {statusConfig.label}
                  </Box>
                  <Chip
                    label={anime.type}
                    size="small"
                    sx={{
                      height: 20,
                      fontSize: '0.6875rem',
                      fontWeight: 700,
                      backgroundColor: '#1F1F1F',
                      color: '#B3B3B3',
                      border: '1px solid #2A2A2A',
                    }}
                  />
                  <Typography sx={{ fontSize: '0.75rem', color: '#8C8C8C' }}>
                    {anime.totalEpisodes ? `${anime.totalEpisodes} tập` : 'Chưa rõ tập'}
                  </Typography>
                </Stack>

                {/* Title */}
                <Typography
                  component={Link}
                  href={`/anime/${anime.id}`}
                  sx={{
                    fontWeight: 700,
                    fontSize: '1rem',
                    color: '#FFFFFF',
                    lineHeight: 1.3,
                    mb: 0.5,
                    textDecoration: 'none',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    '&:hover': { color: '#E5232F' },
                  }}
                >
                  {anime.title}
                </Typography>

                {/* Studio & Release Date */}
                <Typography sx={{ fontSize: '0.75rem', color: '#8C8C8C', mb: 1 }}>
                  Studio: <strong style={{ color: '#FFFFFF' }}>{anime.studios[0]}</strong>
                  {anime.releaseDate ? ` • Khởi chiếu: ${anime.releaseDate}` : ''}
                </Typography>

                {/* Synopsis snippet */}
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
                  {anime.categories.slice(0, 3).map((c) => (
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

                {/* Action buttons */}
                <Stack direction="row" spacing={1} sx={{ mt: 2, alignItems: 'center' }}>
                  <Link href={`/watch/${anime.id}/1`} style={{ textDecoration: 'none' }}>
                    <Box
                      sx={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 0.5,
                        px: 1.5,
                        py: 0.6,
                        borderRadius: '6px',
                        backgroundColor: '#E5232F',
                        color: '#FFFFFF',
                        fontSize: '0.8125rem',
                        fontWeight: 700,
                        transition: 'background-color 150ms ease',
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
                        py: 0.6,
                        borderRadius: '6px',
                        backgroundColor: '#1F1F1F',
                        color: '#B3B3B3',
                        border: '1px solid #2A2A2A',
                        fontSize: '0.8125rem',
                        fontWeight: 600,
                        transition: 'color 150ms ease',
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
          </Grid>
        );
      })}
    </Grid>
  );
}
