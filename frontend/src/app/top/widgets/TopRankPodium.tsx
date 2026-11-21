'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Box, Typography, Stack, Chip } from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import MilitaryTechIcon from '@mui/icons-material/MilitaryTech';
import { Button } from '@/components/ui';
import { AnimeDetailDto } from '@/contracts/anime.contract';

interface RankedAnimeItem extends AnimeDetailDto {
  calculatedRank: number;
}

interface TopRankPodiumProps {
  top3: RankedAnimeItem[];
}

export function TopRankPodium({ top3 }: TopRankPodiumProps) {
  if (top3.length === 0) return null;

  // Podium order: [Rank 2, Rank 1, Rank 3] for visual presentation
  const first = top3[0];
  const second = top3.length > 1 ? top3[1] : null;
  const third = top3.length > 2 ? top3[2] : null;

  const podiumItems = [
    { item: second, rank: 2, color: '#C0C0C0', label: 'HẠNG 2', icon: <MilitaryTechIcon sx={{ color: '#C0C0C0', fontSize: 24 }} /> },
    { item: first, rank: 1, color: '#FFD700', label: 'QUÁN QUÂN #1', icon: <EmojiEventsIcon sx={{ color: '#FFD700', fontSize: 30 }} />, highlight: true },
    { item: third, rank: 3, color: '#CD7F32', label: 'HẠNG 3', icon: <MilitaryTechIcon sx={{ color: '#CD7F32', fontSize: 24 }} /> },
  ].filter((p) => p.item !== null) as {
    item: RankedAnimeItem;
    rank: number;
    color: string;
    label: string;
    icon: React.ReactNode;
    highlight?: boolean;
  }[];

  return (
    <Box sx={{ mb: 6 }}>
      <Typography
        variant="h2"
        sx={{
          fontSize: { xs: '1.25rem', md: '1.5rem' },
          fontWeight: 700,
          color: '#FFFFFF',
          mb: 3,
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
        }}
      >
        <EmojiEventsIcon sx={{ color: '#FFD700', fontSize: '1.8rem' }} />
        Top 3 Anime Nổi Bật Nhất
      </Typography>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
          gap: 3,
          alignItems: 'end',
        }}
      >
        {podiumItems.map(({ item, rank, color, label, icon, highlight }) => (
          <Box
            key={item.id}
            sx={{
              position: 'relative',
              borderRadius: '12px',
              backgroundColor: '#141414',
              border: highlight ? '2px solid rgba(255, 215, 0, 0.6)' : '1px solid #2A2A2A',
              boxShadow: highlight
                ? '0 0 24px rgba(255, 215, 0, 0.2), 0 8px 32px rgba(0,0,0,0.8)'
                : '0 4px 20px rgba(0,0,0,0.6)',
              overflow: 'hidden',
              transform: highlight ? { xs: 'none', md: 'translateY(-12px)' } : 'none',
              transition: 'transform 200ms ease, box-shadow 200ms ease',
              '&:hover': {
                transform: highlight
                  ? { xs: 'translateY(-4px)', md: 'translateY(-16px)' }
                  : 'translateY(-6px)',
              },
            }}
          >
            {/* Rank Crown Ribbon */}
            <Box
              sx={{
                background: `linear-gradient(90deg, ${color}22 0%, ${color}44 100%)`,
                borderBottom: `1px solid ${color}66`,
                px: 2,
                py: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                {icon}
                <Typography sx={{ fontWeight: 800, fontSize: '0.8125rem', color, letterSpacing: 1 }}>
                  {label}
                </Typography>
              </Stack>
              <Chip
                label={item.type}
                size="small"
                sx={{
                  backgroundColor: '#1F1F1F',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: '0.6875rem',
                  border: '1px solid #2A2A2A',
                }}
              />
            </Box>

            {/* Poster & Content */}
            <Box sx={{ p: 2.5 }}>
              <Box
                sx={{
                  position: 'relative',
                  width: '100%',
                  paddingTop: '60%', // Aspect ratio for hero podium
                  borderRadius: '8px',
                  overflow: 'hidden',
                  mb: 2,
                  backgroundColor: '#0A0A0A',
                }}
              >
                <Image
                  src={item.bannerUrl || item.posterUrl}
                  alt={item.title}
                  fill
                  style={{ objectFit: 'cover' }}
                />
                <Box
                  sx={{
                    position: 'absolute',
                    top: 8,
                    left: 8,
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    backdropFilter: 'blur(8px)',
                    px: 1.25,
                    py: 0.5,
                    borderRadius: '6px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.5,
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                  }}
                >
                  <StarIcon sx={{ color: '#F5A623', fontSize: 16 }} />
                  <Typography sx={{ color: '#FFFFFF', fontWeight: 800, fontSize: '0.8125rem' }}>
                    {item.rating.toFixed(1)}
                  </Typography>
                </Box>
              </Box>

              <Typography
                component={Link}
                href={`/anime/${item.id}`}
                sx={{
                  display: 'block',
                  fontWeight: 700,
                  fontSize: highlight ? '1.125rem' : '1rem',
                  color: '#FFFFFF',
                  lineHeight: 1.3,
                  mb: 0.75,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  textDecoration: 'none',
                  '&:hover': { color: '#E5232F' },
                }}
              >
                {item.title}
              </Typography>

              <Typography
                sx={{
                  fontSize: '0.75rem',
                  color: '#8C8C8C',
                  mb: 1.5,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                }}
              >
                <span>{item.studios[0] || 'Studio'}</span>
                <span>•</span>
                <span>{item.season} {item.year}</span>
                <span>•</span>
                <span>{item.totalEpisodes ? `${item.totalEpisodes} tập` : 'Đang chiếu'}</span>
              </Typography>

              {/* Genre Chips */}
              <Stack direction="row" spacing={0.75} sx={{ mb: 2, flexWrap: 'wrap', gap: 0.5 }}>
                {item.categories.slice(0, 3).map((cat) => (
                  <Chip
                    key={cat}
                    label={cat}
                    size="small"
                    sx={{
                      backgroundColor: '#1F1F1F',
                      color: '#B3B3B3',
                      fontSize: '0.6875rem',
                      height: 22,
                      border: '1px solid #2A2A2A',
                    }}
                  />
                ))}
              </Stack>

              {/* Action Buttons */}
              <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                <Link href={`/watch/${item.id}/1`} style={{ textDecoration: 'none', flex: 1 }}>
                  <Button
                    variant="primary"
                    fullWidth
                    size="small"
                    startIcon={<PlayArrowIcon sx={{ fontSize: 18 }} />}
                    sx={{ height: 36, fontWeight: 700, fontSize: '0.8125rem' }}
                  >
                    Xem Ngay
                  </Button>
                </Link>
                <Link href={`/anime/${item.id}`} style={{ textDecoration: 'none' }}>
                  <Button
                    variant="outline"
                    size="small"
                    sx={{ height: 36, px: 2, fontSize: '0.8125rem' }}
                  >
                    Chi tiết
                  </Button>
                </Link>
              </Stack>
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
