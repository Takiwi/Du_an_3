'use client';

import React from 'react';
import {
  Box,
  Typography,
  Card,
  CardActionArea,
  CardMedia,
  CardContent,
  Chip,
  Stack,
  Button,
  Grid,
} from '@mui/material';
import {
  PlayArrow as PlayIcon,
  NavigateBefore as PrevIcon,
  NavigateNext as NextIcon,
  VideoLibrary as PlaylistIcon,
} from '@mui/icons-material';
import Link from 'next/link';
import { EpisodeInfo } from '../../types/watch.types';

interface EpisodeSelectorProps {
  animeSlug: string;
  episodes: EpisodeInfo[];
  currentEpisodeNumber: number;
}

export const EpisodeSelector: React.FC<EpisodeSelectorProps> = ({
  animeSlug,
  episodes,
  currentEpisodeNumber,
}) => {
  const currentIdx = episodes.findIndex((ep) => ep.episodeNumber === currentEpisodeNumber);
  const prevEp = currentIdx > 0 ? episodes[currentIdx - 1] : null;
  const nextEp = currentIdx < episodes.length - 1 ? episodes[currentIdx + 1] : null;

  return (
    <Box
      sx={{
        bgcolor: '#141414',
        border: '1px solid #2A2A2A',
        borderRadius: 3,
        p: { xs: 2, sm: 2.5 },
      }}
    >
      {/* Header: Title & Total Count */}
      <Stack
        direction="row"
        sx={{
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 1.8,
          pb: 1.5,
          borderBottom: '1px solid #2A2A2A',
        }}
      >
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <PlaylistIcon sx={{ color: '#E5232F', fontSize: 22 }} />
          <Typography
            variant="h6"
            sx={{
              color: '#fff',
              fontWeight: 700,
              fontSize: '1rem',
              whiteSpace: 'nowrap',
            }}
          >
            Danh sách tập
          </Typography>
          <Chip
            size="small"
            label={`${episodes.length} tập`}
            sx={{
              bgcolor: 'rgba(255,255,255,0.08)',
              color: 'rgba(255,255,255,0.7)',
              fontSize: '0.75rem',
              height: 22,
            }}
          />
        </Stack>

        <Typography
          variant="caption"
          sx={{
            color: 'rgba(255,255,255,0.5)',
            fontSize: '0.78rem',
            fontWeight: 600,
            whiteSpace: 'nowrap',
          }}
        >
          Tập {currentEpisodeNumber}/{episodes.length}
        </Typography>
      </Stack>

      {/* Episode Navigation Action Bar (Prev / Next Buttons) */}
      <Grid container spacing={1.5} sx={{ mb: 2 }}>
        <Grid size={6}>
          <Button
            fullWidth
            variant="outlined"
            component={Link}
            href={prevEp ? `/watch/${animeSlug}/${prevEp.episodeNumber}` : '#'}
            disabled={!prevEp}
            startIcon={<PrevIcon />}
            sx={{
              color: prevEp ? '#fff' : 'rgba(255,255,255,0.3)',
              borderColor: prevEp ? 'rgba(255,255,255,0.18)' : '#222',
              bgcolor: 'rgba(255,255,255,0.04)',
              '&:hover': {
                bgcolor: 'rgba(255,255,255,0.1)',
                borderColor: 'rgba(255,255,255,0.35)',
              },
              fontSize: '0.82rem',
              fontWeight: 600,
              py: 0.85,
              px: 1,
              borderRadius: 2,
              textTransform: 'none',
              whiteSpace: 'nowrap',
            }}
          >
            Tập trước
          </Button>
        </Grid>

        <Grid size={6}>
          <Button
            fullWidth
            variant="contained"
            component={Link}
            href={nextEp ? `/watch/${animeSlug}/${nextEp.episodeNumber}` : '#'}
            disabled={!nextEp}
            endIcon={<NextIcon />}
            sx={{
              color: '#fff',
              bgcolor: nextEp ? '#E5232F' : 'rgba(255,255,255,0.06)',
              '&:hover': { bgcolor: nextEp ? '#c41823' : 'rgba(255,255,255,0.06)' },
              fontSize: '0.82rem',
              fontWeight: 700,
              py: 0.85,
              px: 1,
              borderRadius: 2,
              textTransform: 'none',
              whiteSpace: 'nowrap',
              boxShadow: nextEp ? '0 4px 14px rgba(229, 35, 47, 0.35)' : 'none',
            }}
          >
            Tập kế tiếp
          </Button>
        </Grid>
      </Grid>

      {/* Episode List Scroll Container */}
      <Stack
        spacing={1.5}
        sx={{
          maxHeight: 520,
          overflowY: 'auto',
          pr: 0.5,
          '&::-webkit-scrollbar': { width: 5 },
          '&::-webkit-scrollbar-thumb': { bgcolor: '#2A2A2A', borderRadius: 4 },
        }}
      >
        {episodes.map((ep) => {
          const isActive = ep.episodeNumber === currentEpisodeNumber;

          return (
            <Card
              key={ep.episodeNumber}
              sx={{
                bgcolor: isActive ? 'rgba(229, 35, 47, 0.12)' : 'rgba(255,255,255,0.02)',
                border: `1px solid ${isActive ? '#E5232F' : '#222'}`,
                borderRadius: 2,
                transition: '0.2s',
                '&:hover': {
                  bgcolor: isActive ? 'rgba(229, 35, 47, 0.18)' : 'rgba(255,255,255,0.06)',
                  borderColor: isActive ? '#E5232F' : '#444',
                },
              }}
            >
              <CardActionArea
                component={Link}
                href={`/watch/${animeSlug}/${ep.episodeNumber}`}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  p: 1,
                  justifyContent: 'flex-start',
                }}
              >
                {/* Thumbnail */}
                <Box
                  sx={{
                    position: 'relative',
                    width: 120,
                    height: 68,
                    flexShrink: 0,
                    borderRadius: 1.5,
                    overflow: 'hidden',
                  }}
                >
                  <CardMedia
                    component="img"
                    image={ep.thumbnail}
                    alt={ep.title}
                    sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  {isActive ? (
                    <Box
                      sx={{
                        position: 'absolute',
                        inset: 0,
                        bgcolor: 'rgba(229, 35, 47, 0.6)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <PlayIcon sx={{ color: '#fff', fontSize: 28 }} />
                    </Box>
                  ) : (
                    <Box
                      sx={{
                        position: 'absolute',
                        bottom: 4,
                        right: 4,
                        bgcolor: 'rgba(0,0,0,0.75)',
                        px: 0.8,
                        py: 0.2,
                        borderRadius: 1,
                        fontSize: '0.68rem',
                        color: '#fff',
                        fontWeight: 600,
                      }}
                    >
                      {ep.duration}
                    </Box>
                  )}
                </Box>

                {/* Info */}
                <CardContent sx={{ py: 0.5, px: 1.5, flex: 1, '&:last-child': { pb: 0.5 } }}>
                  <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 0.3 }}>
                    <Typography
                      variant="subtitle2"
                      sx={{
                        color: isActive ? '#E5232F' : '#fff',
                        fontWeight: 700,
                        fontSize: '0.88rem',
                      }}
                    >
                      Tập {ep.episodeNumber}
                    </Typography>
                    {isActive && (
                      <Chip
                        size="small"
                        label="Đang phát"
                        sx={{
                          height: 18,
                          fontSize: '0.65rem',
                          fontWeight: 700,
                          bgcolor: '#E5232F',
                          color: '#fff',
                        }}
                      />
                    )}
                  </Stack>
                  <Typography
                    variant="body2"
                    sx={{
                      color: 'rgba(255,255,255,0.7)',
                      fontSize: '0.8rem',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      display: '-webkit-box',
                      WebkitLineClamp: 1,
                      WebkitBoxOrient: 'vertical',
                    }}
                  >
                    {ep.title}
                  </Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          );
        })}
      </Stack>
    </Box>
  );
};
