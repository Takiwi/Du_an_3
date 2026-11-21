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
  Stack,
  Typography,
} from '@mui/material';
import { AdminAnimeItem } from '../../types/admin.types';

interface AnimeModalProps {
  open: boolean;
  anime: AdminAnimeItem | null;
  onClose: () => void;
  onSave: (data: Partial<AdminAnimeItem>) => void;
}

export function AnimeModal({ open, anime, onClose, onSave }: AnimeModalProps) {
  const [title, setTitle] = useState('');
  const [japaneseTitle, setJapaneseTitle] = useState('');
  const [type, setType] = useState<AdminAnimeItem['type']>('TV');
  const [season, setSeason] = useState<AdminAnimeItem['season']>('SPRING');
  const [year, setYear] = useState<number>(2026);
  const [status, setStatus] = useState<AdminAnimeItem['status']>('ONGOING');
  const [totalEpisodes, setTotalEpisodes] = useState<number>(12);
  const [categoriesStr, setCategoriesStr] = useState('Romance, Comedy');
  const [studiosStr, setStudiosStr] = useState('CloverWorks');
  const [posterUrl, setPosterUrl] = useState('/Marin_Kitagawa.jpg');

  useEffect(() => {
    if (anime) {
      setTitle(anime.title);
      setJapaneseTitle(anime.japaneseTitle || '');
      setType(anime.type);
      setSeason(anime.season);
      setYear(anime.year);
      setStatus(anime.status);
      setTotalEpisodes(anime.totalEpisodes || 12);
      setCategoriesStr(anime.categories.join(', '));
      setStudiosStr(anime.studios.join(', '));
      setPosterUrl(anime.posterUrl);
    } else {
      setTitle('');
      setJapaneseTitle('');
      setType('TV');
      setSeason('SPRING');
      setYear(2026);
      setStatus('ONGOING');
      setTotalEpisodes(12);
      setCategoriesStr('Action, Adventure');
      setStudiosStr('MAPPA');
      setPosterUrl('/banner.jpg');
    }
  }, [anime, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onSave({
      title: title.trim(),
      japaneseTitle: japaneseTitle.trim(),
      type,
      season,
      year: Number(year),
      status,
      totalEpisodes: Number(totalEpisodes),
      categories: categoriesStr.split(',').map((c) => c.trim()).filter(Boolean),
      studios: studiosStr.split(',').map((s) => s.trim()).filter(Boolean),
      posterUrl,
    });
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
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
          {anime ? 'Chỉnh Sửa Anime' : 'Thêm Anime Mới Vào Hệ Thống'}
        </DialogTitle>

        <DialogContent sx={{ py: 3 }}>
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, md: 8 }}>
              <TextField
                fullWidth
                label="Tên Anime (Tiêu đề chính)"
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

            <Grid size={{ xs: 12, md: 4 }}>
              <FormControl fullWidth size="small">
                <InputLabel sx={{ color: '#8C8C8C' }}>Định dạng (Type)</InputLabel>
                <Select
                  value={type}
                  label="Định dạng (Type)"
                  onChange={(e) => setType(e.target.value as AdminAnimeItem['type'])}
                  sx={{ backgroundColor: '#1F1F1F', border: '1px solid #2A2A2A' }}
                >
                  <MenuItem value="TV">TV Series (Phim bộ)</MenuItem>
                  <MenuItem value="MOVIE">Movie (Chiếu rạp)</MenuItem>
                  <MenuItem value="OVA">OVA</MenuItem>
                  <MenuItem value="SPECIAL">Special</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="Tên Tiếng Nhật (Kanji/Romaji)"
                value={japaneseTitle}
                onChange={(e) => setJapaneseTitle(e.target.value)}
                size="small"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#1F1F1F',
                    border: '1px solid #2A2A2A',
                  },
                }}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="Studio Sản Xuất (phẩy để phân tách)"
                value={studiosStr}
                onChange={(e) => setStudiosStr(e.target.value)}
                size="small"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#1F1F1F',
                    border: '1px solid #2A2A2A',
                  },
                }}
              />
            </Grid>

            <Grid size={{ xs: 6, md: 3 }}>
              <FormControl fullWidth size="small">
                <InputLabel sx={{ color: '#8C8C8C' }}>Mùa</InputLabel>
                <Select
                  value={season}
                  label="Mùa"
                  onChange={(e) => setSeason(e.target.value as AdminAnimeItem['season'])}
                  sx={{ backgroundColor: '#1F1F1F', border: '1px solid #2A2A2A' }}
                >
                  <MenuItem value="SPRING">Mùa Xuân</MenuItem>
                  <MenuItem value="SUMMER">Mùa Hạ</MenuItem>
                  <MenuItem value="FALL">Mùa Thu</MenuItem>
                  <MenuItem value="WINTER">Mùa Đông</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid size={{ xs: 6, md: 3 }}>
              <TextField
                fullWidth
                label="Năm phát sóng"
                type="number"
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                size="small"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#1F1F1F',
                    border: '1px solid #2A2A2A',
                  },
                }}
              />
            </Grid>

            <Grid size={{ xs: 6, md: 3 }}>
              <FormControl fullWidth size="small">
                <InputLabel sx={{ color: '#8C8C8C' }}>Trạng thái</InputLabel>
                <Select
                  value={status}
                  label="Trạng thái"
                  onChange={(e) => setStatus(e.target.value as AdminAnimeItem['status'])}
                  sx={{ backgroundColor: '#1F1F1F', border: '1px solid #2A2A2A' }}
                >
                  <MenuItem value="ONGOING">Đang chiếu</MenuItem>
                  <MenuItem value="COMPLETED">Trọn bộ</MenuItem>
                  <MenuItem value="UPCOMING">Sắp chiếu</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid size={{ xs: 6, md: 3 }}>
              <TextField
                fullWidth
                label="Tổng số tập"
                type="number"
                value={totalEpisodes}
                onChange={(e) => setTotalEpisodes(Number(e.target.value))}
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
                label="Thể loại (phân cách bằng dấu phẩy: Romance, Action,...)"
                value={categoriesStr}
                onChange={(e) => setCategoriesStr(e.target.value)}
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
                label="Đường dẫn Poster (URL / CloudFront S3 key)"
                value={posterUrl}
                onChange={(e) => setPosterUrl(e.target.value)}
                size="small"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#1F1F1F',
                    border: '1px solid #2A2A2A',
                  },
                }}
              />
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
            sx={{
              backgroundColor: '#E5232F',
              color: '#FFFFFF',
              fontWeight: 700,
              '&:hover': { backgroundColor: '#C41D27' },
            }}
          >
            Lưu Thông Tin
          </MuiButton>
        </DialogActions>
      </form>
    </Dialog>
  );
}
