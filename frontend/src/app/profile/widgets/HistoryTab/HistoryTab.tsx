'use client';

import React from 'react';
import {
  Box,
  Typography,
  Card,
  CardMedia,
  CardContent,
  LinearProgress,
  Stack,
  Button,
  Chip,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  PlayArrow as PlayIcon,
  DeleteOutlined as DeleteIcon,
  HistoryToggleOff as EmptyHistoryIcon,
  AccessTime as TimeIcon,
} from '@mui/icons-material';
import Link from 'next/link';
import { ProfileHistoryItem } from '../../types/profile.types';

interface HistoryTabProps {
  history: ProfileHistoryItem[];
  onClearHistory: () => void;
}

export const HistoryTab: React.FC<HistoryTabProps> = ({
  history,
  onClearHistory,
}) => {
  return (
    <Box
      sx={{
        bgcolor: '#141414',
        border: '1px solid #2A2A2A',
        borderRadius: 3,
        p: { xs: 2.5, sm: 3 },
      }}
    >
      {/* Header with Clear Button */}
      <Stack
        direction="row"
        sx={{
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 3,
          pb: 2,
          borderBottom: '1px solid #262626',
        }}
      >
        <Typography variant="h6" sx={{ color: '#fff', fontWeight: 700, fontSize: '1.05rem' }}>
          Lịch sử xem gần đây ({history.length})
        </Typography>

        {history.length > 0 && (
          <Button
            size="small"
            variant="outlined"
            startIcon={<DeleteIcon />}
            onClick={onClearHistory}
            sx={{
              color: 'rgba(255,255,255,0.7)',
              borderColor: '#333',
              borderRadius: 2,
              textTransform: 'none',
              fontSize: '0.8rem',
              '&:hover': { color: '#E5232F', borderColor: '#E5232F', bgcolor: 'rgba(229, 35, 47, 0.08)' },
            }}
          >
            Xóa toàn bộ lịch sử
          </Button>
        )}
      </Stack>

      {/* History Items List */}
      {history.length > 0 ? (
        <Stack spacing={2}>
          {history.map((item) => {
            const percent = Math.min(
              100,
              Math.round((item.progressSeconds / item.durationSeconds) * 100)
            );

            return (
              <Card
                key={item.id}
                sx={{
                  bgcolor: 'rgba(255,255,255,0.02)',
                  border: '1px solid #262626',
                  borderRadius: 2.5,
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: { xs: 'column', sm: 'row' },
                  alignItems: { xs: 'flex-start', sm: 'center' },
                  p: 1.5,
                  gap: 2,
                  transition: '0.2s',
                  '&:hover': {
                    borderColor: '#444',
                    bgcolor: 'rgba(255,255,255,0.04)',
                  },
                }}
              >
                {/* Thumbnail */}
                <Box
                  sx={{
                    position: 'relative',
                    width: { xs: '100%', sm: 180 },
                    height: 100,
                    borderRadius: 2,
                    overflow: 'hidden',
                    flexShrink: 0,
                  }}
                >
                  <CardMedia
                    component="img"
                    image={item.thumbnailUrl}
                    alt={item.animeTitle}
                    sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <Box
                    sx={{
                      position: 'absolute',
                      bottom: 6,
                      right: 6,
                      bgcolor: 'rgba(0,0,0,0.8)',
                      px: 0.8,
                      py: 0.2,
                      borderRadius: 1,
                      fontSize: '0.68rem',
                      color: '#fff',
                      fontWeight: 600,
                    }}
                  >
                    Tập {item.episodeNumber}
                  </Box>
                </Box>

                {/* Details */}
                <Box sx={{ flex: 1, width: '100%' }}>
                  <Typography
                    variant="caption"
                    sx={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.3 }}
                  >
                    <TimeIcon sx={{ fontSize: 13 }} /> {item.watchedAt}
                  </Typography>

                  <Typography
                    variant="subtitle1"
                    component={Link}
                    href={`/anime/${item.animeSlug}`}
                    sx={{
                      color: '#fff',
                      fontWeight: 700,
                      fontSize: '0.95rem',
                      textDecoration: 'none',
                      '&:hover': { color: '#E5232F' },
                      mb: 0.3,
                      display: 'block',
                    }}
                  >
                    {item.animeTitle}
                  </Typography>

                  <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.82rem', mb: 1.5 }}>
                    {item.episodeTitle}
                  </Typography>

                  {/* Progress */}
                  <Box sx={{ maxWidth: { xs: '100%', sm: 380 } }}>
                    <LinearProgress
                      variant="determinate"
                      value={percent}
                      sx={{
                        height: 4,
                        borderRadius: 2,
                        bgcolor: 'rgba(255,255,255,0.1)',
                        '& .MuiLinearProgress-bar': { bgcolor: '#E5232F' },
                      }}
                    />
                    <Stack direction="row" sx={{ justifyContent: 'space-between', mt: 0.5 }}>
                      <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.7rem' }}>
                        Đã xem {Math.floor(item.progressSeconds / 60)} phút / {Math.floor(item.durationSeconds / 60)} phút
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#E5232F', fontWeight: 700, fontSize: '0.7rem' }}>
                        {percent}%
                      </Typography>
                    </Stack>
                  </Box>
                </Box>

                {/* Play Action */}
                <Box sx={{ flexShrink: 0, alignSelf: { xs: 'stretch', sm: 'center' } }}>
                  <Button
                    fullWidth
                    variant="contained"
                    size="small"
                    startIcon={<PlayIcon />}
                    component={Link}
                    href={`/watch/${item.animeSlug}/${item.episodeNumber}`}
                    sx={{
                      bgcolor: '#E5232F',
                      '&:hover': { bgcolor: '#c41823' },
                      borderRadius: 2,
                      textTransform: 'none',
                      fontWeight: 700,
                      px: 2.5,
                      py: 0.8,
                    }}
                  >
                    Xem tiếp
                  </Button>
                </Box>
              </Card>
            );
          })}
        </Stack>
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
          <EmptyHistoryIcon sx={{ fontSize: 64, color: 'rgba(255,255,255,0.2)' }} />
          <Typography variant="h6" sx={{ color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>
            Lịch sử xem đang trống
          </Typography>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.4)' }}>
            Các tập anime bạn đã xem sẽ được tự động lưu lại tại đây để bạn tiện xem tiếp bất cứ lúc nào.
          </Typography>
        </Box>
      )}
    </Box>
  );
};
