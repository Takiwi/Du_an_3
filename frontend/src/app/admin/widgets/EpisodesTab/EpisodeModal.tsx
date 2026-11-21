'use client';

import React, { useState } from 'react';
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
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import { AdminAnimeItem } from '../../types/admin.types';

interface EpisodeModalProps {
  open: boolean;
  animes: AdminAnimeItem[];
  onClose: () => void;
  onSave: (data: {
    animeId: string;
    episodeNumber: number;
    title: string;
    videoMediaId: string;
    duration: number;
  }) => void;
}

export function EpisodeModal({ open, animes, onClose, onSave }: EpisodeModalProps) {
  const [selectedAnimeId, setSelectedAnimeId] = useState(animes[0]?.id || 'a1');
  const [episodeNumber, setEpisodeNumber] = useState<number>(3);
  const [title, setTitle] = useState('Tập 3: Cuộc hẹn hò cosplay đầu tiên');
  const [videoMediaId, setVideoMediaId] = useState('e6d5aa83-53c7-4290-b327-d7aa676a9696');
  const [duration, setDuration] = useState<number>(1440);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      animeId: selectedAnimeId,
      episodeNumber: Number(episodeNumber),
      title: title.trim(),
      videoMediaId: videoMediaId.trim(),
      duration: Number(duration),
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
          Upload & Cấu Hình Tập Phim Mới
        </DialogTitle>

        <DialogContent sx={{ py: 3 }}>
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12 }}>
              <FormControl fullWidth size="small">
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

            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                label="Số tập"
                type="number"
                value={episodeNumber}
                onChange={(e) => setEpisodeNumber(Number(e.target.value))}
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

            <Grid size={{ xs: 12, sm: 8 }}>
              <TextField
                fullWidth
                label="Tiêu đề tập phim"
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
              <TextField
                fullWidth
                label="Video Media Asset ID (AWS S3 UUID)"
                value={videoMediaId}
                onChange={(e) => setVideoMediaId(e.target.value)}
                required
                helperText="Mã Media Asset đã được transcode HLS thành master.m3u8 trên S3"
                size="small"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#1F1F1F',
                    border: '1px solid #2A2A2A',
                    fontFamily: 'monospace',
                  },
                  '& .MuiFormHelperText-root': { color: '#8C8C8C' },
                }}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label="Thời lượng video (giây)"
                type="number"
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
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
                  backgroundColor: 'rgba(52, 152, 219, 0.08)',
                  border: '1px solid rgba(52, 152, 219, 0.25)',
                }}
              >
                <Typography sx={{ fontSize: '0.8125rem', color: '#3498DB', fontWeight: 600, mb: 0.5 }}>
                  🌐 Phân Phối Trực Tiếp Qua CloudFront CDN
                </Typography>
                <Typography sx={{ fontSize: '0.75rem', color: '#B3B3B3', lineHeight: 1.5 }}>
                  Stream Endpoint: <code>d31hqr84vlcjuz.cloudfront.net/hls/{videoMediaId}/master.m3u8</code><br />
                  Chế độ mã hóa: Multi-bitrate HLS (1080p FHD, 720p HD, 480p SD).
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions sx={{ borderTop: '1px solid #1F1F1F', px: 3, py: 2 }}>
          <MuiButton onClick={onClose} sx={{ color: '#8C8C8C' }}>
            Hủy
          </MuiButton>
          <MuiButton
            type="submit"
            variant="contained"
            startIcon={<CloudUploadIcon />}
            sx={{
              backgroundColor: '#E5232F',
              color: '#FFFFFF',
              fontWeight: 700,
              '&:hover': { backgroundColor: '#C41D27' },
            }}
          >
            Lưu Tập Phim
          </MuiButton>
        </DialogActions>
      </form>
    </Dialog>
  );
}
