'use client';

import React from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardMedia,
  CardContent,
  CardActionArea,
  LinearProgress,
  Stack,
  Button,
  Chip,
  IconButton,
} from '@mui/material';
import {
  PlayArrow as PlayIcon,
  Bookmark as BookmarkIcon,
  History as HistoryIcon,
  Star as StarIcon,
  ArrowForward as ArrowForwardIcon,
} from '@mui/icons-material';
import Link from 'next/link';
import {
  UserProfileData,
  ProfileBookmarkItem,
  ProfileHistoryItem,
  ProfileTabType,
} from '../../types/profile.types';

interface OverviewTabProps {
  profile: UserProfileData;
  bookmarks: ProfileBookmarkItem[];
  history: ProfileHistoryItem[];
  onNavigateTab: (tab: ProfileTabType) => void;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  profile,
  bookmarks,
  history,
  onNavigateTab,
}) => {
  const latestWatch = history[0];
  const recentBookmarks = bookmarks.slice(0, 4);

  return (
    <Stack spacing={4}>
      {/* Continue Watching Highlight */}
      {latestWatch && (
        <Box
          sx={{
            bgcolor: '#141414',
            border: '1px solid #2A2A2A',
            borderRadius: 3,
            p: { xs: 2.5, sm: 3 },
          }}
        >
          <Stack
            direction="row"
            sx={{
              alignItems: 'center',
              justifyContent: 'space-between',
              mb: 2,
            }}
          >
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
              <HistoryIcon sx={{ color: '#E5232F', fontSize: 22 }} />
              <Typography variant="h6" sx={{ fontWeight: 700, fontSize: '1.05rem', color: '#fff' }}>
                Đang xem dở
              </Typography>
            </Stack>

            <Button
              size="small"
              onClick={() => onNavigateTab('history')}
              endIcon={<ArrowForwardIcon />}
              sx={{ color: '#E5232F', textTransform: 'none', fontWeight: 600, fontSize: '0.8rem' }}
            >
              Xem lịch sử đầy đủ
            </Button>
          </Stack>

          <Card
            sx={{
              bgcolor: 'rgba(255,255,255,0.02)',
              border: '1px solid #262626',
              borderRadius: 2.5,
              overflow: 'hidden',
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
            }}
          >
            {/* Thumbnail */}
            <Box sx={{ position: 'relative', width: { xs: '100%', sm: 260 }, height: 150, flexShrink: 0 }}>
              <CardMedia
                component="img"
                image={latestWatch.thumbnailUrl}
                alt={latestWatch.animeTitle}
                sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <Box
                sx={{
                  position: 'absolute',
                  inset: 0,
                  bgcolor: 'rgba(0,0,0,0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <IconButton
                  component={Link}
                  href={`/watch/${latestWatch.animeSlug}/${latestWatch.episodeNumber}`}
                  sx={{
                    bgcolor: 'rgba(229, 35, 47, 0.9)',
                    color: '#fff',
                    '&:hover': { bgcolor: '#ff2d3d' },
                  }}
                >
                  <PlayIcon sx={{ fontSize: 32 }} />
                </IconButton>
              </Box>
            </Box>

            {/* Info & Progress */}
            <Box sx={{ p: 2.5, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <Typography variant="caption" sx={{ color: '#E5232F', fontWeight: 700, textTransform: 'uppercase', mb: 0.5 }}>
                Xem lần cuối: {latestWatch.watchedAt}
              </Typography>
              <Typography variant="h6" sx={{ color: '#fff', fontWeight: 700, fontSize: '1.1rem', mb: 0.5 }}>
                {latestWatch.animeTitle}
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', mb: 2 }}>
                {latestWatch.episodeTitle}
              </Typography>

              {/* Progress bar */}
              <Box sx={{ width: '100%', mb: 1.5 }}>
                <LinearProgress
                  variant="determinate"
                  value={Math.min(100, (latestWatch.progressSeconds / latestWatch.durationSeconds) * 100)}
                  sx={{
                    height: 6,
                    borderRadius: 3,
                    bgcolor: 'rgba(255,255,255,0.1)',
                    '& .MuiLinearProgress-bar': { bgcolor: '#E5232F' },
                  }}
                />
                <Stack direction="row" sx={{ justifyContent: 'space-between', mt: 0.8 }}>
                  <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>
                    Đã xem: {Math.floor(latestWatch.progressSeconds / 60)}:{(latestWatch.progressSeconds % 60).toString().padStart(2, '0')} / {Math.floor(latestWatch.durationSeconds / 60)}:00
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#E5232F', fontWeight: 700 }}>
                    {Math.round((latestWatch.progressSeconds / latestWatch.durationSeconds) * 100)}%
                  </Typography>
                </Stack>
              </Box>

              <Box>
                <Button
                  variant="contained"
                  size="small"
                  startIcon={<PlayIcon />}
                  component={Link}
                  href={`/watch/${latestWatch.animeSlug}/${latestWatch.episodeNumber}`}
                  sx={{
                    bgcolor: '#E5232F',
                    '&:hover': { bgcolor: '#c41823' },
                    borderRadius: 2,
                    textTransform: 'none',
                    fontWeight: 700,
                    px: 2.5,
                  }}
                >
                  Xem tiếp tập {latestWatch.episodeNumber}
                </Button>
              </Box>
            </Box>
          </Card>
        </Box>
      )}

      {/* Recent Bookmarks Section */}
      <Box
        sx={{
          bgcolor: '#141414',
          border: '1px solid #2A2A2A',
          borderRadius: 3,
          p: { xs: 2.5, sm: 3 },
        }}
      >
        <Stack
          direction="row"
          sx={{
            alignItems: 'center',
            justifyContent: 'space-between',
            mb: 2.5,
          }}
        >
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <BookmarkIcon sx={{ color: '#E5232F', fontSize: 22 }} />
            <Typography variant="h6" sx={{ fontWeight: 700, fontSize: '1.05rem', color: '#fff' }}>
              Anime đã lưu gần đây ({bookmarks.length})
            </Typography>
          </Stack>

          <Button
            size="small"
            onClick={() => onNavigateTab('bookmarks')}
            endIcon={<ArrowForwardIcon />}
            sx={{ color: '#E5232F', textTransform: 'none', fontWeight: 600, fontSize: '0.8rem' }}
          >
            Xem tất cả
          </Button>
        </Stack>

        <Grid container spacing={2.5}>
          {recentBookmarks.map((item) => (
            <Grid key={item.id} size={{ xs: 6, sm: 4, md: 3 }}>
              <Card
                sx={{
                  bgcolor: 'rgba(255,255,255,0.02)',
                  border: '1px solid #262626',
                  borderRadius: 2.5,
                  overflow: 'hidden',
                  transition: '0.2s',
                  '&:hover': {
                    borderColor: '#E5232F',
                    transform: 'translateY(-4px)',
                  },
                }}
              >
                <CardActionArea component={Link} href={`/anime/${item.slug}`}>
                  <Box sx={{ position: 'relative', paddingTop: '140%', width: '100%' }}>
                    <CardMedia
                      component="img"
                      image={item.posterUrl}
                      alt={item.title}
                      sx={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 8,
                        right: 8,
                        bgcolor: 'rgba(0,0,0,0.75)',
                        backdropFilter: 'blur(4px)',
                        px: 1,
                        py: 0.3,
                        borderRadius: 1.5,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5,
                      }}
                    >
                      <StarIcon sx={{ color: '#ffd700', fontSize: 14 }} />
                      <Typography sx={{ color: '#fff', fontSize: '0.75rem', fontWeight: 700 }}>
                        {item.rating}
                      </Typography>
                    </Box>
                  </Box>

                  <CardContent sx={{ p: 1.5 }}>
                    <Typography
                      variant="subtitle2"
                      sx={{
                        color: '#fff',
                        fontWeight: 700,
                        fontSize: '0.9rem',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: '-webkit-box',
                        WebkitLineClamp: 1,
                        WebkitBoxOrient: 'vertical',
                        mb: 0.5,
                      }}
                    >
                      {item.title}
                    </Typography>

                    <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.75rem' }}>
                        Tập {item.currentEpisode}/{item.totalEpisodes}
                      </Typography>
                      <Chip
                        size="small"
                        label={item.status}
                        sx={{
                          height: 18,
                          fontSize: '0.65rem',
                          bgcolor: 'rgba(76, 175, 80, 0.15)',
                          color: '#4caf50',
                          fontWeight: 600,
                        }}
                      />
                    </Stack>
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>
    </Stack>
  );
};
