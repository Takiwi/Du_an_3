'use client';

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button as MuiButton,
  Box,
  Typography,
  Stack,
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import { AdminAnimeItem, AdminEpisodeItem } from '../../types/admin.types';

interface EpisodeModalProps {
  open: boolean;
  animes: AdminAnimeItem[];
  defaultAnimeId: string;
  episode: AdminEpisodeItem | null;
  isSaving?: boolean;
  isUploading?: boolean;
  onClose: () => void;
  onSave: (data: {
    animeId: string;
    title: string;
    videoFile?: File | null;
    thumbnailFile?: File | null;
  }) => void | Promise<void>;
}

export function EpisodeModal({
  open,
  animes,
  defaultAnimeId,
  episode,
  isSaving = false,
  isUploading = false,
  onClose,
  onSave,
}: EpisodeModalProps) {
  const [selectedAnimeId, setSelectedAnimeId] = useState(defaultAnimeId || '');
  const [title, setTitle] = useState('');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);

  useEffect(() => {
    if (!open) return;
    if (episode) {
      setSelectedAnimeId(episode.animeId);
      setTitle(episode.title);
    } else {
      setSelectedAnimeId(defaultAnimeId || animes[0]?.id || '');
      setTitle('');
    }
    setVideoFile(null);
    setThumbnailFile(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [episode?.id, defaultAnimeId, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAnimeId || !title.trim()) return;

    await onSave({
      animeId: selectedAnimeId,
      title: title.trim(),
      videoFile,
      thumbnailFile,
    });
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
            backgroundColor: '#141414',
            border: '1px solid #2A2A2A',
            borderRadius: '12px',
            color: '#FFFFFF',
          },
        },
      }}
    >
      <form onSubmit={handleSubmit}>
        <DialogTitle sx={{ borderBottom: '1px solid #1F1F1F', pb: 1.5, fontWeight: 800 }}>
          {episode
            ? `Chỉnh Sửa Tập ${episode.episodeNumber}`
            : 'Tạo Tập Phim & Upload Media Lên S3'}
        </DialogTitle>

        <DialogContent sx={{ py: 3 }}>
          <Grid container spacing={2.5} sx={{ pt: 1 }}>
            <Grid size={{ xs: 12 }}>
              <FormControl fullWidth size="small" disabled={Boolean(episode)}>
                <InputLabel sx={{ color: '#8C8C8C' }}>Chọn bộ anime</InputLabel>
                <Select
                  value={selectedAnimeId}
                  label="Chọn bộ anime"
                  onChange={(e) => setSelectedAnimeId(e.target.value)}
                  sx={{ backgroundColor: '#1F1F1F', border: '1px solid #2A2A2A' }}
                >
                  {animes.map((a) => (
                    <MenuItem key={a.id} value={a.id}>
                      {a.title} ({a.type})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label="Tiêu đề tập phim"
                placeholder="Ví dụ: Tập 1: Khởi đầu hành trình"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                size="small"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#1F1F1F',
                    border: '1px solid #2A2A2A',
                  },
                }}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Box
                sx={{
                  p: 2,
                  borderRadius: '8px',
                  backgroundColor: '#1A1A1A',
                  border: '1px solid #2A2A2A',
                }}
              >
                <Typography sx={{ fontSize: '0.8125rem', fontWeight: 700, mb: 1.25 }}>
                  Upload File Lên S3 (Tùy chọn)
                </Typography>

                <Stack spacing={1.5}>
                  <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                    <MuiButton
                      component="label"
                      variant="outlined"
                      size="small"
                      startIcon={<CloudUploadIcon />}
                      sx={{ color: '#fff', borderColor: '#3A3A3A' }}
                    >
                      Chọn Video Tập Phim (MP4)
                      <input
                        type="file"
                        hidden
                        accept="video/*"
                        onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                      />
                    </MuiButton>
                    <Typography sx={{ fontSize: '0.75rem', color: '#8C8C8C' }} noWrap>
                      {videoFile ? videoFile.name : 'Chưa chọn video'}
                    </Typography>
                  </Stack>

                  <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                    <MuiButton
                      component="label"
                      variant="outlined"
                      size="small"
                      startIcon={<CloudUploadIcon />}
                      sx={{ color: '#fff', borderColor: '#3A3A3A' }}
                    >
                      Chọn Ảnh Thumbnail
                      <input
                        type="file"
                        hidden
                        accept="image/*"
                        onChange={(e) => setThumbnailFile(e.target.files?.[0] || null)}
                      />
                    </MuiButton>
                    <Typography sx={{ fontSize: '0.75rem', color: '#8C8C8C' }} noWrap>
                      {thumbnailFile ? thumbnailFile.name : 'Chưa chọn thumbnail'}
                    </Typography>
                  </Stack>
                </Stack>
              </Box>
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Box
                sx={{
                  p: 2,
                  borderRadius: '8px',
                  backgroundColor: 'rgba(52, 152, 219, 0.08)',
                  border: '1px solid rgba(52, 152, 219, 0.25)',
                }}
              >
                <Typography sx={{ fontSize: '0.8125rem', color: '#3498DB', fontWeight: 600, mb: 0.5 }}>
                  Pipeline Tự Động Sau Upload (`media-service` → `stream-service` → `anime-service`)
                </Typography>
                <Typography sx={{ fontSize: '0.75rem', color: '#B3B3B3', lineHeight: 1.5 }}>
                  Sau khi upload video lên S3, `stream-service` tự động chuyển mã HLS (`master.m3u8`) và cập nhật trạng thái tập sang `READY`.
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions sx={{ borderTop: '1px solid #1F1F1F', px: 3, py: 2 }}>
          <MuiButton onClick={onClose} sx={{ color: '#8C8C8C' }} disabled={isSaving || isUploading}>
            Hủy
          </MuiButton>
          <MuiButton
            type="submit"
            variant="contained"
            disabled={isSaving || isUploading || !selectedAnimeId}
            startIcon={<CloudUploadIcon />}
            sx={{
              backgroundColor: '#E5232F',
              color: '#FFFFFF',
              fontWeight: 700,
              '&:hover': { backgroundColor: '#C41D27' },
            }}
          >
            {isUploading
              ? 'Đang upload S3...'
              : isSaving
                ? 'Đang lưu...'
                : episode
                  ? 'Cập Nhật Tập'
                  : 'Tạo Tập Phim'}
          </MuiButton>
        </DialogActions>
      </form>
    </Dialog>
  );
}
