'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Box,
  Typography,
  Stack,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Tooltip,
} from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import VisibilityIcon from '@mui/icons-material/Visibility';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { AnimeDetailDto } from '@/contracts/anime.contract';

interface RankedAnimeItem extends AnimeDetailDto {
  calculatedRank: number;
}

interface TopRankTableProps {
  items: RankedAnimeItem[];
}

export function TopRankTable({ items }: TopRankTableProps) {
  const getRankBadgeStyle = (rank: number) => {
    switch (rank) {
      case 1:
        return {
          background: 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)',
          color: '#000000',
          border: '1px solid #FFD700',
          boxShadow: '0 0 12px rgba(255, 215, 0, 0.4)',
        };
      case 2:
        return {
          background: 'linear-gradient(135deg, #E0E0E0 0%, #A0A0A0 100%)',
          color: '#000000',
          border: '1px solid #C0C0C0',
          boxShadow: '0 0 10px rgba(192, 192, 192, 0.3)',
        };
      case 3:
        return {
          background: 'linear-gradient(135deg, #CD7F32 0%, #8B4513 100%)',
          color: '#FFFFFF',
          border: '1px solid #CD7F32',
          boxShadow: '0 0 10px rgba(205, 127, 50, 0.3)',
        };
      default:
        return {
          background: '#1F1F1F',
          color: '#B3B3B3',
          border: '1px solid #2A2A2A',
        };
    }
  };

  return (
    <TableContainer
      component={Paper}
      sx={{
        backgroundColor: '#141414',
        border: '1px solid #2A2A2A',
        borderRadius: '12px',
        overflow: 'hidden',
      }}
    >
      <Table sx={{ minWidth: 700 }}>
        <TableHead>
          <TableRow sx={{ backgroundColor: '#1A1A1A' }}>
            <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.8125rem', width: 80, textAlign: 'center' }}>
              HẠNG
            </TableCell>
            <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.8125rem' }}>
              ANIME
            </TableCell>
            <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.8125rem', width: 140, textAlign: 'center' }}>
              ĐIỂM / ĐÁNH GIÁ
            </TableCell>
            <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.8125rem', width: 130, textAlign: 'center' }}>
              LƯỢT XEM
            </TableCell>
            <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.8125rem', width: 130, textAlign: 'center' }}>
              THAO TÁC
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {items.map((anime) => {
            const rankStyle = getRankBadgeStyle(anime.calculatedRank);
            return (
              <TableRow
                key={anime.id}
                sx={{
                  borderBottom: '1px solid #1F1F1F',
                  transition: 'background-color 150ms ease',
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.03)',
                  },
                }}
              >
                {/* 1. Rank Number */}
                <TableCell sx={{ textAlign: 'center' }}>
                  <Box
                    sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 36,
                      height: 36,
                      borderRadius: '8px',
                      fontWeight: 900,
                      fontSize: '1rem',
                      ...rankStyle,
                    }}
                  >
                    #{anime.calculatedRank}
                  </Box>
                </TableCell>

                {/* 2. Anime Poster & Info */}
                <TableCell>
                  <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
                    <Box
                      component={Link}
                      href={`/anime/${anime.id}`}
                      sx={{
                        position: 'relative',
                        width: 60,
                        height: 90,
                        flexShrink: 0,
                        borderRadius: '6px',
                        overflow: 'hidden',
                        backgroundColor: '#0A0A0A',
                        border: '1px solid #2A2A2A',
                        transition: 'transform 150ms ease',
                        '&:hover': { transform: 'scale(1.05)' },
                      }}
                    >
                      <Image
                        src={anime.posterUrl}
                        alt={anime.title}
                        fill
                        style={{ objectFit: 'cover' }}
                      />
                    </Box>

                    <Box sx={{ overflow: 'hidden' }}>
                      <Typography
                        component={Link}
                        href={`/anime/${anime.id}`}
                        sx={{
                          fontWeight: 700,
                          fontSize: '0.9375rem',
                          color: '#FFFFFF',
                          textDecoration: 'none',
                          display: 'block',
                          mb: 0.5,
                          '&:hover': { color: '#E5232F' },
                        }}
                      >
                        {anime.title}
                      </Typography>

                      {anime.japaneseTitle && (
                        <Typography
                          sx={{
                            fontSize: '0.75rem',
                            color: '#6B6B6B',
                            mb: 0.75,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {anime.japaneseTitle}
                        </Typography>
                      )}

                      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 0.5 }}>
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
                          {anime.studios[0]} • {anime.season} {anime.year}
                        </Typography>
                        {anime.categories.slice(0, 2).map((c) => (
                          <Chip
                            key={c}
                            label={c}
                            size="small"
                            sx={{
                              height: 20,
                              fontSize: '0.6875rem',
                              backgroundColor: '#1A1A1A',
                              color: '#B3B3B3',
                            }}
                          />
                        ))}
                      </Stack>
                    </Box>
                  </Stack>
                </TableCell>

                {/* 3. Score */}
                <TableCell sx={{ textAlign: 'center' }}>
                  <Box
                    sx={{
                      display: 'inline-flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 0.25,
                    }}
                  >
                    <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
                      <StarIcon sx={{ color: '#F5A623', fontSize: 18 }} />
                      <Typography sx={{ color: '#FFFFFF', fontWeight: 800, fontSize: '1rem' }}>
                        {anime.rating.toFixed(1)}
                      </Typography>
                    </Stack>
                    <Typography sx={{ color: '#6B6B6B', fontSize: '0.6875rem' }}>
                      {anime.ratingCount.toLocaleString()} votes
                    </Typography>
                  </Box>
                </TableCell>

                {/* 4. Views */}
                <TableCell sx={{ textAlign: 'center' }}>
                  <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', justifyContent: 'center' }}>
                    <VisibilityIcon sx={{ color: '#8C8C8C', fontSize: 16 }} />
                    <Typography sx={{ color: '#B3B3B3', fontSize: '0.8125rem', fontWeight: 600 }}>
                      {anime.views.toLocaleString()}
                    </Typography>
                  </Stack>
                </TableCell>

                {/* 5. Actions */}
                <TableCell sx={{ textAlign: 'center' }}>
                  <Stack direction="row" spacing={1} sx={{ justifyContent: 'center' }}>
                    <Tooltip title="Xem ngay tập 1">
                      <Box
                        component={Link}
                        href={`/watch/${anime.id}/1`}
                        sx={{
                          width: 34,
                          height: 34,
                          borderRadius: '6px',
                          backgroundColor: '#E5232F',
                          color: '#FFFFFF',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'background-color 150ms ease',
                          '&:hover': { backgroundColor: '#C41D27' },
                        }}
                      >
                        <PlayArrowIcon sx={{ fontSize: 18 }} />
                      </Box>
                    </Tooltip>
                    <Tooltip title="Xem thông tin chi tiết">
                      <Box
                        component={Link}
                        href={`/anime/${anime.id}`}
                        sx={{
                          width: 34,
                          height: 34,
                          borderRadius: '6px',
                          backgroundColor: '#1F1F1F',
                          color: '#B3B3B3',
                          border: '1px solid #2A2A2A',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'color 150ms ease, border-color 150ms ease',
                          '&:hover': { color: '#FFFFFF', borderColor: '#4A4A4A' },
                        }}
                      >
                        <InfoOutlinedIcon sx={{ fontSize: 18 }} />
                      </Box>
                    </Tooltip>
                  </Stack>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
