'use client';

import React, { useState } from 'react';
import {
  Box,
  Typography,
  Stack,
  Button,
  Chip,
  IconButton,
  Tooltip,
  Snackbar,
} from '@mui/material';
import {
  Favorite as FavoriteIcon,
  FavoriteBorder as FavoriteBorderIcon,
  Bookmark as BookmarkIcon,
  BookmarkBorder as BookmarkBorderIcon,
  Share as ShareIcon,
  Star as StarIcon,
  Visibility as ViewsIcon,
  InfoOutlined as InfoIcon,
} from '@mui/icons-material';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/libs/context/auth.context';
import {
  getBookmarkControllerGetBookmarksQueryKey,
  useBookmarkControllerCreate,
  useBookmarkControllerDelete,
  useBookmarkControllerGetBookmarks,
} from '@/generated/user/bookmark/bookmark';
import { parseApiError } from '@/libs/utils/api-error.util';
import { AnimeWatchDetail, EpisodeInfo } from '../../types/watch.types';

interface WatchInfoProps {
  anime: AnimeWatchDetail;
  currentEpisode: EpisodeInfo;
}

export const WatchInfo: React.FC<WatchInfoProps> = ({ anime, currentEpisode }) => {
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [isLiked, setIsLiked] = useState<boolean>(false);
  const [likeCount, setLikeCount] = useState<number>(anime.views || 0);
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [snackbarMsg, setSnackbarMsg] = useState<string>('');
  const [showFullSynopsis, setShowFullSynopsis] = useState<boolean>(false);

  const { data: bookmarksRes } = useBookmarkControllerGetBookmarks(
    { page: 1, limit: 100 },
    { query: { enabled: isAuthenticated } }
  );

  const isBookmarked = Boolean(
    bookmarksRes?.data?.items?.some((b) => b.id === anime.id)
  );

  const { mutate: createBookmark } = useBookmarkControllerCreate({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getBookmarkControllerGetBookmarksQueryKey(),
        });
        setSnackbarMsg('Đã thêm anime vào danh sách yêu thích!');
        setSnackbarOpen(true);
      },
      onError: (err) => {
        setSnackbarMsg(parseApiError(err, 'Không thể lưu vào danh sách.'));
        setSnackbarOpen(true);
      },
    },
  });

  const { mutate: deleteBookmark } = useBookmarkControllerDelete({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getBookmarkControllerGetBookmarksQueryKey(),
        });
        setSnackbarMsg('Đã xóa anime khỏi danh sách yêu thích');
        setSnackbarOpen(true);
      },
      onError: (err) => {
        setSnackbarMsg(parseApiError(err, 'Không thể bỏ lưu khỏi danh sách.'));
        setSnackbarOpen(true);
      },
    },
  });

  const handleToggleLike = () => {
    setIsLiked(!isLiked);
    setLikeCount((prev) => (isLiked ? prev - 1 : prev + 1));
  };

  const handleToggleBookmark = () => {
    if (!isAuthenticated) {
      setSnackbarMsg('Vui lòng đăng nhập để lưu anime vào danh sách yêu thích!');
      setSnackbarOpen(true);
      return;
    }
    if (isBookmarked) {
      deleteBookmark({ id: anime.id });
    } else {
      createBookmark({ id: anime.id });
    }
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setSnackbarMsg('Đã sao chép liên kết vào bộ nhớ tạm!');
      setSnackbarOpen(true);
    }
  };

  return (
    <Box
      sx={{
        bgcolor: '#141414',
        border: '1px solid #2A2A2A',
        borderRadius: 3,
        p: { xs: 2.5, sm: 3 },
      }}
    >
      {/* Title & Episode Badge */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{
          alignItems: { xs: 'flex-start', sm: 'center' },
          justifyContent: 'space-between',
          mb: 2,
        }}
      >
        <Box>
          <Typography
            variant="h5"
            sx={{
              color: '#fff',
              fontWeight: 800,
              fontSize: { xs: '1.25rem', sm: '1.5rem' },
              mb: 0.5,
            }}
          >
            {anime.title}
          </Typography>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)' }}>
            {currentEpisode.title}
          </Typography>
        </Box>

        {/* Action Buttons */}
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <Button
            variant="outlined"
            size="small"
            onClick={handleToggleLike}
            startIcon={isLiked ? <FavoriteIcon sx={{ color: '#E5232F' }} /> : <FavoriteBorderIcon />}
            sx={{
              color: isLiked ? '#E5232F' : '#fff',
              borderColor: isLiked ? '#E5232F' : '#333',
              borderRadius: 2,
              textTransform: 'none',
              fontWeight: 600,
              '&:hover': {
                borderColor: '#E5232F',
                bgcolor: 'rgba(229, 35, 47, 0.08)',
              },
            }}
          >
            {likeCount}
          </Button>

          <Button
            variant="outlined"
            size="small"
            onClick={handleToggleBookmark}
            startIcon={isBookmarked ? <BookmarkIcon sx={{ color: '#E5232F' }} /> : <BookmarkBorderIcon />}
            sx={{
              color: isBookmarked ? '#E5232F' : '#fff',
              borderColor: isBookmarked ? '#E5232F' : '#333',
              borderRadius: 2,
              textTransform: 'none',
              fontWeight: 600,
              '&:hover': {
                borderColor: '#E5232F',
                bgcolor: 'rgba(229, 35, 47, 0.08)',
              },
            }}
          >
            {isBookmarked ? 'Đã lưu' : 'Theo dõi'}
          </Button>

          <Tooltip title="Chia sẻ liên kết">
            <IconButton
              onClick={handleShare}
              sx={{
                color: '#fff',
                border: '1px solid #333',
                borderRadius: 2,
                '&:hover': { borderColor: '#E5232F', color: '#E5232F' },
              }}
            >
              <ShareIcon sx={{ fontSize: 20 }} />
            </IconButton>
          </Tooltip>
        </Stack>
      </Stack>

      {/* Meta Stats Row */}
      <Stack
        direction="row"
        spacing={2}
        sx={{
          alignItems: 'center',
          flexWrap: 'wrap',
          mb: 2.5,
          pb: 2,
          borderBottom: '1px solid #222',
          gap: 1,
        }}
      >
        <Chip
          icon={<StarIcon sx={{ color: '#ffb400 !important', fontSize: 16 }} />}
          label={`${anime.rating} / 10`}
          size="small"
          sx={{ bgcolor: 'rgba(255, 180, 0, 0.1)', color: '#ffb400', fontWeight: 700 }}
        />
        <Chip
          icon={<ViewsIcon sx={{ color: 'rgba(255,255,255,0.7) !important', fontSize: 16 }} />}
          label={`${anime.views.toLocaleString()} lượt xem`}
          size="small"
          sx={{ bgcolor: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.85)' }}
        />
        <Chip
          label={`${anime.season} ${anime.year}`}
          size="small"
          sx={{ bgcolor: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.85)' }}
        />
        <Chip
          label={anime.status}
          size="small"
          sx={{ bgcolor: 'rgba(76, 175, 80, 0.15)', color: '#4caf50', fontWeight: 600 }}
        />

        {/* Genres */}
        <Stack direction="row" spacing={0.8} sx={{ flexWrap: 'wrap', gap: 0.8 }}>
          {anime.genres.map((g) => (
            <Chip
              key={g}
              label={g}
              size="small"
              sx={{
                bgcolor: 'rgba(229, 35, 47, 0.12)',
                color: '#ff5252',
                fontSize: '0.72rem',
                fontWeight: 600,
              }}
            />
          ))}
        </Stack>
      </Stack>

      {/* Synopsis Description */}
      <Box>
        <Typography
          variant="body2"
          sx={{
            color: 'rgba(255,255,255,0.8)',
            lineHeight: 1.7,
            overflow: 'hidden',
            display: '-webkit-box',
            WebkitLineClamp: showFullSynopsis ? 'unset' : 3,
            WebkitBoxOrient: 'vertical',
          }}
        >
          {anime.synopsis}
        </Typography>

        <Button
          size="small"
          onClick={() => setShowFullSynopsis(!showFullSynopsis)}
          sx={{
            p: 0,
            mt: 0.8,
            color: '#E5232F',
            fontSize: '0.8rem',
            textTransform: 'none',
            fontWeight: 600,
            '&:hover': { bgcolor: 'transparent', textDecoration: 'underline' },
          }}
        >
          {showFullSynopsis ? 'Thu gọn' : 'Xem thêm nội dung...'}
        </Button>
      </Box>

      {/* Notification Toast */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={() => setSnackbarOpen(false)}
        message={snackbarMsg}
      />
    </Box>
  );
};
