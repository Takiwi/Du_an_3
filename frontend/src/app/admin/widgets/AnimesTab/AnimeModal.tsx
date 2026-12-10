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
  FormControlLabel,
  Switch,
  Box,
  Chip,
  OutlinedInput,
  Typography,
  Stack,
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import { AdminAnimeItem, AdminCategoryItem } from '../../types/admin.types';

interface AnimeModalProps {
  open: boolean;
  anime: AdminAnimeItem | null;
  availableCategories: AdminCategoryItem[];
  isSaving?: boolean;
  isUploading?: boolean;
  onClose: () => void;
  onSave: (data: Partial<AdminAnimeItem>) => void | Promise<void>;
  onUploadMedia?: (
    file: File,
    mediaType: 'IMAGE' | 'VIDEO',
    purpose: 'POSTER' | 'BANNER',
    ownerId: string
  ) => Promise<boolean>;
}

const fieldSx = {
  '& .MuiOutlinedInput-root': {
    backgroundColor: '#1F1F1F',
    border: '1px solid #2A2A2A',
  },
};

export function AnimeModal({
  open,
  anime,
  availableCategories,
  isSaving = false,
  isUploading = false,
  onClose,
  onSave,
  onUploadMedia,
}: AnimeModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<AdminAnimeItem['type']>('TV');
  const [season, setSeason] = useState<AdminAnimeItem['season']>('SPRING');
  const [year, setYear] = useState<number>(2026);
  const [status, setStatus] = useState<AdminAnimeItem['status']>('ONGOING');
  const [totalEpisodes, setTotalEpisodes] = useState<number>(12);
  const [isPublished, setIsPublished] = useState<boolean>(true);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [studiosStr, setStudiosStr] = useState('CloverWorks');
  const [authorsStr, setAuthorsStr] = useState('Unknown');
  const [franchiseName, setFranchiseName] = useState('');
  const [franchiseDescription, setFranchiseDescription] = useState('');

  useEffect(() => {
    if (!open) return;
    if (anime) {
      const titleToId = new Map(
        availableCategories.map((c) => [c.title, c.id])
      );
      setTitle(anime.title);
      setDescription(anime.description || '');
      setType(anime.type);
      setSeason(anime.season);
      setYear(anime.year);
      setStatus(anime.status);
      setTotalEpisodes(anime.totalEpisodes || 12);
      setIsPublished(anime.isPublished);
      setSelectedCategories(
        (anime.categories || []).map((c) => titleToId.get(c) ?? c)
      );
      setStudiosStr(anime.studios.join(', ') || 'Unknown');
      setAuthorsStr(anime.authors.join(', ') || 'Unknown');
      setFranchiseName(anime.franchiseName || '');
      setFranchiseDescription(anime.franchiseDescription || '');
    } else {
      setTitle('');
      setDescription('');
      setType('TV');
      setSeason('SPRING');
      setYear(2026);
      setStatus('ONGOING');
      setTotalEpisodes(12);
      setIsPublished(true);
      setSelectedCategories(
        availableCategories.length > 0 ? [availableCategories[0].id] : []
      );
      setStudiosStr('MAPPA');
      setAuthorsStr('Unknown');
      setFranchiseName('');
      setFranchiseDescription('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anime?.id, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    await onSave({
      title: title.trim(),
      description: description.trim(),
      type,
      season,
      year: Number(year),
      status,
      isPublished,
      totalEpisodes: totalEpisodes > 0 ? Number(totalEpisodes) : null,
      categories: selectedCategories,
      studios: studiosStr
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      authors: authorsStr
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean),
      franchiseName: franchiseName.trim() || undefined,
      franchiseDescription: franchiseDescription.trim() || undefined,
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
          <Grid container spacing={2.5} sx={{ pt: 1 }}>
            <Grid size={{ xs: 12, md: 8 }}>
              <TextField
                fullWidth
                label="Tên Anime"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                size="small"
                sx={fieldSx}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <FormControl fullWidth size="small">
                <InputLabel sx={{ color: '#8C8C8C' }}>Định dạng</InputLabel>
                <Select
                  value={type}
                  label="Định dạng"
                  onChange={(e) => setType(e.target.value as AdminAnimeItem['type'])}
                  sx={{ backgroundColor: '#1F1F1F', border: '1px solid #2A2A2A' }}
                >
                  <MenuItem value="TV">TV Series (TV_SHOW)</MenuItem>
                  <MenuItem value="MOVIE">Movie (MOVIE)</MenuItem>
                  <MenuItem value="OVA">OVA (OVE)</MenuItem>
                  <MenuItem value="SPECIAL">Special (SPECIAL)</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Mô tả nội dung (Description)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                size="small"
                sx={fieldSx}
              />
            </Grid>

            <Grid size={{ xs: 6, md: 3 }}>
              <FormControl fullWidth size="small">
                <InputLabel sx={{ color: '#8C8C8C' }}>Mùa phát sóng</InputLabel>
                <Select
                  value={season}
                  label="Mùa phát sóng"
                  onChange={(e) => setSeason(e.target.value as AdminAnimeItem['season'])}
                  sx={{ backgroundColor: '#1F1F1F', border: '1px solid #2A2A2A' }}
                >
                  <MenuItem value="WINTER">Mùa Đông (Winter)</MenuItem>
                  <MenuItem value="SPRING">Mùa Xuân (Spring)</MenuItem>
                  <MenuItem value="SUMMER">Mùa Hạ (Summer)</MenuItem>
                  <MenuItem value="FALL">Mùa Thu (Fall)</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid size={{ xs: 6, md: 3 }}>
              <TextField
                fullWidth
                label="Năm phát hành"
                type="number"
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                size="small"
                sx={fieldSx}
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
                  <MenuItem value="ONGOING">Đang chiếu (CURRENT_SHOWING)</MenuItem>
                  <MenuItem value="COMPLETED">Trọn bộ (COMPLETED)</MenuItem>
                  <MenuItem value="UPCOMING">Sắp chiếu (COMING_SOON)</MenuItem>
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
                sx={fieldSx}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="Tác giả (phân cách dấu phẩy)"
                value={authorsStr}
                onChange={(e) => setAuthorsStr(e.target.value)}
                size="small"
                sx={fieldSx}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="Studio sản xuất (phân cách dấu phẩy)"
                value={studiosStr}
                onChange={(e) => setStudiosStr(e.target.value)}
                size="small"
                sx={fieldSx}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <FormControl fullWidth size="small">
                <InputLabel sx={{ color: '#8C8C8C' }}>Thể loại (Categories)</InputLabel>
                <Select
                  multiple
                  value={selectedCategories}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSelectedCategories(typeof val === 'string' ? val.split(',') : val);
                  }}
                  input={<OutlinedInput label="Thể loại (Categories)" />}
                  renderValue={(selected) => {
                    const idToTitle = new Map(
                      availableCategories.map((c) => [c.id, c.title])
                    );
                    return (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {selected.map((val) => (
                          <Chip
                            key={val}
                            label={idToTitle.get(val) ?? val}
                            size="small"
                            sx={{ bgcolor: '#E5232F', color: '#fff', height: 22 }}
                          />
                        ))}
                      </Box>
                    );
                  }}
                  sx={{ backgroundColor: '#1F1F1F', border: '1px solid #2A2A2A' }}
                >
                  {availableCategories.map((cat) => (
                    <MenuItem key={cat.id} value={cat.id}>
                      {cat.title}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {!anime && (
              <>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label="Tên Franchise (tùy chọn)"
                    value={franchiseName}
                    onChange={(e) => setFranchiseName(e.target.value)}
                    size="small"
                    sx={fieldSx}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label="Mô tả Franchise (tùy chọn)"
                    value={franchiseDescription}
                    onChange={(e) => setFranchiseDescription(e.target.value)}
                    size="small"
                    sx={fieldSx}
                  />
                </Grid>
              </>
            )}

            <Grid size={{ xs: 12 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                    color="error"
                  />
                }
                label="Công khai bộ phim (isPublished)"
              />
            </Grid>

            {anime && onUploadMedia && (
              <Grid size={{ xs: 12 }}>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: '8px',
                    backgroundColor: '#1A1A1A',
                    border: '1px solid #2A2A2A',
                  }}
                >
                  <Typography sx={{ fontSize: '0.8125rem', fontWeight: 700, mb: 1.5 }}>
                    Upload Ảnh Lên AWS S3 (Presigned POST)
                  </Typography>
                  <Stack direction="row" spacing={2} sx={{ flexWrap: 'wrap', gap: 1 }}>
                    <MuiButton
                      component="label"
                      variant="outlined"
                      size="small"
                      disabled={isUploading}
                      startIcon={<CloudUploadIcon />}
                      sx={{ color: '#fff', borderColor: '#3A3A3A' }}
                    >
                      Upload Poster (2:3)
                      <input
                        type="file"
                        hidden
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) onUploadMedia(file, 'IMAGE', 'POSTER', anime.id);
                          e.target.value = '';
                        }}
                      />
                    </MuiButton>

                    <MuiButton
                      component="label"
                      variant="outlined"
                      size="small"
                      disabled={isUploading}
                      startIcon={<CloudUploadIcon />}
                      sx={{ color: '#fff', borderColor: '#3A3A3A' }}
                    >
                      Upload Banner (16:9)
                      <input
                        type="file"
                        hidden
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) onUploadMedia(file, 'IMAGE', 'BANNER', anime.id);
                          e.target.value = '';
                        }}
                      />
                    </MuiButton>
                  </Stack>
                </Box>
              </Grid>
            )}
          </Grid>
        </DialogContent>

        <DialogActions sx={{ borderTop: '1px solid #1F1F1F', px: 3, py: 2 }}>
          <MuiButton onClick={onClose} sx={{ color: '#8C8C8C' }} disabled={isSaving || isUploading}>
            Hủy
          </MuiButton>
          <MuiButton
            type="submit"
            variant="contained"
            disabled={isSaving || isUploading}
            sx={{
              backgroundColor: '#E5232F',
              color: '#FFFFFF',
              fontWeight: 700,
              '&:hover': { backgroundColor: '#C41D27' },
            }}
          >
            {isSaving ? 'Đang lưu...' : 'Lưu Thông Tin'}
          </MuiButton>
        </DialogActions>
      </form>
    </Dialog>
  );
}
