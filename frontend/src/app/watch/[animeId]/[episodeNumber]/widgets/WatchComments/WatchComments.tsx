'use client';

import React, { useState } from 'react';
import {
  Box,
  Typography,
  Avatar,
  TextField,
  Button,
  Stack,
  IconButton,
  Chip,
} from '@mui/material';
import {
  ChatBubbleOutlined as CommentIcon,
  ThumbUpAltOutlined as LikeIcon,
  Reply as ReplyIcon,
  Send as SendIcon,
} from '@mui/icons-material';
import { useAuth } from '@/libs/context/auth.context';

interface CommentItem {
  id: string;
  userName: string;
  userAvatar: string;
  timestamp: string;
  videoTimestamp?: string;
  content: string;
  likes: number;
  isLiked?: boolean;
}

const INITIAL_COMMENTS: CommentItem[] = [
  {
    id: 'c1',
    userName: 'KuroNeko24',
    userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
    timestamp: '2 giờ trước',
    videoTimestamp: '04:12',
    content: 'Đoạn này biểu cảm của Marin đáng yêu quá chừng! Âm thanh và hình ảnh 1080p xem mượt thật sự!',
    likes: 42,
  },
  {
    id: 'c2',
    userName: 'AnimeLover99',
    userAvatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&auto=format&fit=crop&q=80',
    timestamp: '5 giờ trước',
    videoTimestamp: '12:45',
    content: 'Tua video mượt mà không bị giật lag, chuyển từ 720p sang 1080p gần như tức thì. Quá đỉnh!',
    likes: 19,
  },
  {
    id: 'c3',
    userName: 'GojoFanboy',
    userAvatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=100&auto=format&fit=crop&q=80',
    timestamp: '1 ngày trước',
    content: 'Bao giờ ra tập 2 vậy mọi người? Hóng quá!',
    likes: 8,
  },
];

export const WatchComments: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const [comments, setComments] = useState<CommentItem[]>(INITIAL_COMMENTS);
  const [newComment, setNewComment] = useState<string>('');

  const handleAddComment = () => {
    if (!newComment.trim()) return;

    const newItem: CommentItem = {
      id: `c-${Date.now()}`,
      userName: user ? user.username : 'Khách Ẩn Danh',
      userAvatar: user ? (user.avatarUrl || '/Marin_Kitagawa.jpg') : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
      timestamp: 'Vừa xong',
      content: newComment.trim(),
      likes: 0,
    };

    setComments([newItem, ...comments]);
    setNewComment('');
  };

  const handleLikeComment = (id: string) => {
    setComments(
      comments.map((c) => {
        if (c.id === id) {
          const isLiked = !c.isLiked;
          return {
            ...c,
            isLiked,
            likes: isLiked ? c.likes + 1 : c.likes - 1,
          };
        }
        return c;
      })
    );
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
      {/* Header */}
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2.5 }}>
        <CommentIcon sx={{ color: '#E5232F', fontSize: 22 }} />
        <Typography variant="h6" sx={{ color: '#fff', fontWeight: 700, fontSize: '1.05rem' }}>
          Bình luận ({comments.length})
        </Typography>
      </Stack>

      {/* Input Form */}
      <Box sx={{ mb: 3 }}>
        <Stack direction="row" spacing={2} sx={{ alignItems: 'flex-start' }}>
          <Avatar
            src={user?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
            alt={user?.username || 'User'}
            sx={{ width: 40, height: 40, border: '2px solid #E5232F' }}
          />
          <Box sx={{ flex: 1 }}>
            <TextField
              fullWidth
              multiline
              minRows={2}
              maxRows={4}
              placeholder={
                isAuthenticated
                  ? 'Viết bình luận của bạn về tập này...'
                  : 'Bình luận với tư cách Khách (hoặc đăng nhập để lưu tài khoản)...'
              }
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              sx={{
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
            <Stack direction="row" sx={{ justifyContent: 'flex-end', mt: 1 }}>
              <Button
                variant="contained"
                size="small"
                endIcon={<SendIcon />}
                onClick={handleAddComment}
                disabled={!newComment.trim()}
                sx={{
                  bgcolor: '#E5232F',
                  '&:hover': { bgcolor: '#c41823' },
                  borderRadius: 2,
                  textTransform: 'none',
                  fontWeight: 600,
                  px: 2.5,
                }}
              >
                Gửi bình luận
              </Button>
            </Stack>
          </Box>
        </Stack>
      </Box>

      {/* Comment List */}
      <Stack spacing={2.5}>
        {comments.map((item) => (
          <Box
            key={item.id}
            sx={{
              display: 'flex',
              gap: 2,
              pb: 2,
              borderBottom: '1px solid rgba(255,255,255,0.05)',
              '&:last-child': { borderBottom: 'none', pb: 0 },
            }}
          >
            <Avatar src={item.userAvatar} alt={item.userName} sx={{ width: 36, height: 36 }} />
            <Box sx={{ flex: 1 }}>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 0.5 }}>
                <Typography variant="subtitle2" sx={{ color: '#fff', fontWeight: 600, fontSize: '0.88rem' }}>
                  {item.userName}
                </Typography>
                {item.videoTimestamp && (
                  <Chip
                    label={item.videoTimestamp}
                    size="small"
                    sx={{
                      height: 18,
                      fontSize: '0.68rem',
                      bgcolor: 'rgba(229, 35, 47, 0.15)',
                      color: '#ff5252',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  />
                )}
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.75rem' }}>
                  • {item.timestamp}
                </Typography>
              </Stack>

              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.85)', lineHeight: 1.6, mb: 1 }}>
                {item.content}
              </Typography>

              <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
                <Button
                  size="small"
                  onClick={() => handleLikeComment(item.id)}
                  startIcon={<LikeIcon sx={{ fontSize: 16, color: item.isLiked ? '#E5232F' : 'inherit' }} />}
                  sx={{
                    color: item.isLiked ? '#E5232F' : 'rgba(255,255,255,0.6)',
                    fontSize: '0.75rem',
                    p: 0,
                    minWidth: 'unset',
                    textTransform: 'none',
                    '&:hover': { color: '#E5232F', bgcolor: 'transparent' },
                  }}
                >
                  {item.likes}
                </Button>

                <Button
                  size="small"
                  startIcon={<ReplyIcon sx={{ fontSize: 16 }} />}
                  sx={{
                    color: 'rgba(255,255,255,0.6)',
                    fontSize: '0.75rem',
                    p: 0,
                    minWidth: 'unset',
                    textTransform: 'none',
                    '&:hover': { color: '#fff', bgcolor: 'transparent' },
                  }}
                >
                  Trả lời
                </Button>
              </Stack>
            </Box>
          </Box>
        ))}
      </Stack>
    </Box>
  );
};
