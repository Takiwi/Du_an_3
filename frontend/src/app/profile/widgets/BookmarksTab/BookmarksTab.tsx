'use client';

import React, { useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardMedia,
  CardContent,
  CardActionArea,
  TextField,
  InputAdornment,
  Stack,
  Button,
  Chip,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Search as SearchIcon,
  Star as StarIcon,
  PlayArrow as PlayIcon,
  DeleteOutlined as DeleteIcon,
  BookmarkBorder as EmptyBookmarkIcon,
} from '@mui/icons-material';
import Link from 'next/link';
import { ProfileBookmarkItem } from '../../types/profile.types';

interface BookmarksTabProps {
  bookmarks: ProfileBookmarkItem[];
  onRemoveBookmark: (animeId: string) => void;
}

export const BookmarksTab: React.FC<BookmarksTabProps> = ({
  bookmarks,
  onRemoveBookmark,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredBookmarks = bookmarks.filter((item) => {
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'ongoing' && item.status === 'Đang phát sóng') ||
      (statusFilter === 'completed' && item.status === 'Hoàn thành');
    return matchesSearch && matchesStatus;
  });

  return (
    <Box
      sx={{
        bgcolor: '#141414',
        border: '1px solid #2A2A2A',
        borderRadius: 3,
        p: { xs: 2.5, sm: 3 },
      }}
    >
      {/* Search and Filters Header */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{
          alignItems: { xs: 'stretch', sm: 'center' },
          justifyContent: 'space-between',
          mb: 3,
        }}
      >
        {/* Search Field */}
        <TextField
          size="small"
          placeholder="Tìm trong danh sách theo dõi..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: 'rgba(255,255,255,0.5)', fontSize: 20 }} />
                </InputAdornment>
              ),
            },
          }}
          sx={{
            minWidth: { xs: '100%', sm: 280 },
            '& .MuiOutlinedInput-root': {
              bgcolor: 'rgba(255,255,255,0.04)',
              color: '#fff',
              borderRadius: 2,
              '& fieldset': { borderColor: '#2A2A2A' },
              '&:hover fieldset': { borderColor: '#444' },
              '&.Mui-focused fieldset': { borderColor: '#E5232F' },
            },
          }}
        />

        {/* Filter Chips */}
        <Stack direction="row" spacing={1} sx={{ overflowX: 'auto', py: 0.5 }}>
          <Chip
            label="Tất cả"
            clickable
            onClick={() => setStatusFilter('all')}
            sx={{
              bgcolor: statusFilter === 'all' ? '#E5232F' : 'rgba(255,255,255,0.06)',
              color: '#fff',
              fontWeight: 600,
            }}
          />
          <Chip
            label="Đang phát sóng"
            clickable
            onClick={() => setStatusFilter('ongoing')}
            sx={{
              bgcolor: statusFilter === 'ongoing' ? '#E5232F' : 'rgba(255,255,255,0.06)',
              color: '#fff',
              fontWeight: 600,
            }}
          />
          <Chip
            label="Đã hoàn thành"
            clickable
            onClick={() => setStatusFilter('completed')}
            sx={{
              bgcolor: statusFilter === 'completed' ? '#E5232F' : 'rgba(255,255,255,0.06)',
              color: '#fff',
              fontWeight: 600,
            }}
          />
        </Stack>
      </Stack>

      {/* Bookmarks Grid */}
      {filteredBookmarks.length > 0 ? (
        <Grid container spacing={2.5}>
          {filteredBookmarks.map((item) => (
            <Grid key={item.id} size={{ xs: 6, sm: 4, md: 3, lg: 2.4 }}>
              <Card
                sx={{
                  bgcolor: 'rgba(255,255,255,0.02)',
                  border: '1px solid #262626',
                  borderRadius: 2.5,
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: '0.2s',
                  '&:hover': {
                    borderColor: '#E5232F',
                    transform: 'translateY(-4px)',
                  },
                }}
              >
                {/* Poster & Rating */}
                <Box sx={{ position: 'relative', paddingTop: '142%', width: '100%' }}>
                  <CardMedia
                    component="img"
                    image={item.posterUrl}
                    alt={item.title}
                    sx={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                  />

                  {/* Rating Tag */}
                  <Box
                    sx={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                      bgcolor: 'rgba(0,0,0,0.8)',
                      backdropFilter: 'blur(4px)',
                      px: 0.9,
                      py: 0.3,
                      borderRadius: 1.5,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.4,
                    }}
                  >
                    <StarIcon sx={{ color: '#ffd700', fontSize: 13 }} />
                    <Typography sx={{ color: '#fff', fontSize: '0.72rem', fontWeight: 700 }}>
                      {item.rating}
                    </Typography>
                  </Box>

                  {/* Remove Button Overlay */}
                  <Tooltip title="Bỏ theo dõi anime này">
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveBookmark(item.animeId);
                      }}
                      sx={{
                        position: 'absolute',
                        top: 8,
                        left: 8,
                        bgcolor: 'rgba(0,0,0,0.7)',
                        color: 'rgba(255,255,255,0.8)',
                        p: 0.6,
                        '&:hover': { bgcolor: '#E5232F', color: '#fff' },
                      }}
                    >
                      <DeleteIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                  </Tooltip>
                </Box>

                {/* Card Content */}
                <CardContent sx={{ p: 1.5, flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <Typography
                    variant="subtitle2"
                    component={Link}
                    href={`/anime/${item.slug}`}
                    sx={{
                      color: '#fff',
                      fontWeight: 700,
                      fontSize: '0.88rem',
                      textDecoration: 'none',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      display: '-webkit-box',
                      WebkitLineClamp: 1,
                      WebkitBoxOrient: 'vertical',
                      mb: 0.5,
                      '&:hover': { color: '#E5232F' },
                    }}
                  >
                    {item.title}
                  </Typography>

                  <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.72rem', mb: 1 }}>
                    {item.genres.join(' • ')}
                  </Typography>

                  <Box sx={{ mt: 'auto', pt: 1, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                    <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                      <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.72rem' }}>
                        Tập {item.currentEpisode}/{item.totalEpisodes}
                      </Typography>
                      <Chip
                        size="small"
                        label={item.status}
                        sx={{
                          height: 18,
                          fontSize: '0.62rem',
                          bgcolor: 'rgba(76, 175, 80, 0.15)',
                          color: '#4caf50',
                          fontWeight: 600,
                        }}
                      />
                    </Stack>

                    <Button
                      fullWidth
                      size="small"
                      variant="contained"
                      startIcon={<PlayIcon sx={{ fontSize: 16 }} />}
                      component={Link}
                      href={`/watch/${item.slug}/1`}
                      sx={{
                        bgcolor: '#E5232F',
                        '&:hover': { bgcolor: '#c41823' },
                        borderRadius: 1.5,
                        textTransform: 'none',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        py: 0.5,
                      }}
                    >
                      Xem phim
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      ) : (
        <Box
          sx={{
            py: 8,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 1.5,
          }}
        >
          <EmptyBookmarkIcon sx={{ fontSize: 64, color: 'rgba(255,255,255,0.2)' }} />
          <Typography variant="h6" sx={{ color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>
            Không tìm thấy anime nào
          </Typography>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.4)' }}>
            Bạn chưa lưu anime nào hoặc không có anime phù hợp với bộ lọc tìm kiếm.
          </Typography>
        </Box>
      )}
    </Box>
  );
};
