'use client';

import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Grid,
  Avatar,
  TextField,
  Stack,
  IconButton,
} from '@mui/material';
import {
  Close as CloseIcon,
  CheckCircle as CheckIcon,
  PhotoCamera as CameraIcon,
} from '@mui/icons-material';
import { ANIME_AVATARS_GALLERY } from '../../data/profile.mock';

interface AvatarPickerModalProps {
  open: boolean;
  currentAvatar: string;
  onClose: () => void;
  onSelectAvatar: (url: string) => void;
}

export const AvatarPickerModal: React.FC<AvatarPickerModalProps> = ({
  open,
  currentAvatar,
  onClose,
  onSelectAvatar,
}) => {
  const [selectedUrl, setSelectedUrl] = useState<string>(currentAvatar);
  const [customUrl, setCustomUrl] = useState<string>('');

  const handleApply = () => {
    const finalUrl = customUrl.trim() || selectedUrl;
    if (finalUrl) {
      onSelectAvatar(finalUrl);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            bgcolor: '#141414',
            color: '#fff',
            border: '1px solid #2A2A2A',
            borderRadius: 3,
            p: 1,
          },
        },
      }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <CameraIcon sx={{ color: '#E5232F' }} />
          <Typography variant="h6" sx={{ fontWeight: 700, fontSize: '1.1rem' }}>
            Chọn ảnh đại diện Anime
          </Typography>
        </Stack>
        <IconButton onClick={onClose} sx={{ color: 'rgba(255,255,255,0.7)', '&:hover': { color: '#fff' } }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 2 }}>
        <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', mb: 2 }}>
          Chọn nhân vật anime bạn yêu thích làm ảnh đại diện hoặc dán đường dẫn ảnh tùy chọn bên dưới:
        </Typography>

        {/* Anime Avatars Grid */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          {ANIME_AVATARS_GALLERY.map((av) => {
            const isSelected = selectedUrl === av.url && !customUrl;

            return (
              <Grid key={av.id} size={{ xs: 3, sm: 3 }}>
                <Box
                  onClick={() => {
                    setSelectedUrl(av.url);
                    setCustomUrl('');
                  }}
                  sx={{
                    position: 'relative',
                    cursor: 'pointer',
                    borderRadius: '50%',
                    p: 0.5,
                    border: `2px solid ${isSelected ? '#E5232F' : 'transparent'}`,
                    transition: '0.2s',
                    '&:hover': {
                      transform: 'scale(1.08)',
                      borderColor: '#E5232F',
                    },
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                  }}
                >
                  <Avatar
                    src={av.url}
                    alt={av.name}
                    sx={{ width: 68, height: 68, boxShadow: '0 4px 10px rgba(0,0,0,0.5)' }}
                  />
                  {isSelected && (
                    <Box
                      sx={{
                        position: 'absolute',
                        bottom: 0,
                        right: 8,
                        bgcolor: '#141414',
                        borderRadius: '50%',
                        display: 'flex',
                      }}
                    >
                      <CheckIcon sx={{ color: '#E5232F', fontSize: 20 }} />
                    </Box>
                  )}
                  <Typography
                    variant="caption"
                    sx={{
                      color: isSelected ? '#E5232F' : 'rgba(255,255,255,0.7)',
                      fontWeight: isSelected ? 700 : 500,
                      fontSize: '0.72rem',
                      mt: 0.8,
                      textAlign: 'center',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      width: '100%',
                    }}
                  >
                    {av.name}
                  </Typography>
                </Box>
              </Grid>
            );
          })}
        </Grid>

        {/* Custom URL Input */}
        <Box sx={{ pt: 1, borderTop: '1px solid #222' }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
            Hoặc nhập URL ảnh đại diện tùy ý:
          </Typography>
          <TextField
            fullWidth
            size="small"
            placeholder="https://example.com/my-anime-avatar.jpg"
            value={customUrl}
            onChange={(e) => setCustomUrl(e.target.value)}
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
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} sx={{ color: 'rgba(255,255,255,0.7)', textTransform: 'none' }}>
          Hủy bỏ
        </Button>
        <Button
          variant="contained"
          onClick={handleApply}
          sx={{
            bgcolor: '#E5232F',
            '&:hover': { bgcolor: '#c41823' },
            borderRadius: 2,
            px: 3,
            textTransform: 'none',
            fontWeight: 700,
          }}
        >
          Áp dụng
        </Button>
      </DialogActions>
    </Dialog>
  );
};
