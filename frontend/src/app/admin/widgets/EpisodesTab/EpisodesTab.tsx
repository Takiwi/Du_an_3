'use client';

import React from 'react';
import Link from 'next/link';
import {
  Box,
  Typography,
  Stack,
  TextField,
  InputAdornment,
  Chip,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Tooltip,
  Button as MuiButton,
  FormControl,
  Select,
  MenuItem,
  CircularProgress,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import AutorenewIcon from '@mui/icons-material/Autorenew';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import ErrorIcon from '@mui/icons-material/Error';
import { AdminAnimeItem, AdminEpisodeItem } from '../../types/admin.types';

interface EpisodesTabProps {
  animes: AdminAnimeItem[];
  selectedAnimeId: string;
  onSelectAnimeId: (id: string) => void;
  episodes: AdminEpisodeItem[];
  totalCount: number;
  isLoading?: boolean;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenAddModal: () => void;
  onOpenEditModal: (episode: AdminEpisodeItem) => void;
  onDeleteEpisode: (id: string, epNum: number) => void;
}

export function EpisodesTab({
  animes,
  selectedAnimeId,
  onSelectAnimeId,
  episodes,
  totalCount,
  isLoading = false,
  searchQuery,
  onSearchChange,
  onOpenAddModal,
  onOpenEditModal,
  onDeleteEpisode,
}: EpisodesTabProps) {
  const getStatusBadge = (status: AdminEpisodeItem['status']) => {
    switch (status) {
      case 'READY':
        return (
          <Chip
            icon={<CheckCircleIcon sx={{ fontSize: '13px !important', color: '#2ECC71 !important' }} />}
            label="Sẵn sàng phát"
            size="small"
            sx={{
              backgroundColor: 'rgba(46, 204, 113, 0.12)',
              color: '#2ECC71',
              border: '1px solid rgba(46, 204, 113, 0.3)',
              fontSize: '0.6875rem',
              fontWeight: 700,
            }}
          />
        );
      case 'PROCESSING':
        return (
          <Chip
            icon={<AutorenewIcon sx={{ fontSize: '13px !important', color: '#F1C40F !important' }} />}
            label="Đang transcode"
            size="small"
            sx={{
              backgroundColor: 'rgba(241, 196, 15, 0.12)',
              color: '#F1C40F',
              border: '1px solid rgba(241, 196, 15, 0.3)',
              fontSize: '0.6875rem',
              fontWeight: 700,
            }}
          />
        );
      case 'FAILED':
        return (
          <Chip
            icon={<ErrorIcon sx={{ fontSize: '13px !important', color: '#E5232F !important' }} />}
            label="Lỗi xử lý"
            size="small"
            sx={{
              backgroundColor: 'rgba(229, 35, 47, 0.12)',
              color: '#E5232F',
              border: '1px solid rgba(229, 35, 47, 0.3)',
              fontSize: '0.6875rem',
              fontWeight: 700,
            }}
          />
        );
      case 'PENDING':
      default:
        return (
          <Chip
            icon={<HourglassEmptyIcon sx={{ fontSize: '13px !important', color: '#8C8C8C !important' }} />}
            label="Chờ upload"
            size="small"
            sx={{
              backgroundColor: '#1F1F1F',
              color: '#B3B3B3',
              border: '1px solid #2A2A2A',
              fontSize: '0.6875rem',
            }}
          />
        );
    }
  };

  const formatDuration = (seconds: number) => {
    if (!seconds || seconds <= 0) return '—';
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}p ${s > 0 ? `${s}s` : ''}`;
  };

  return (
    <Box>
      {/* Title & Toolbar */}
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={2}
        sx={{
          alignItems: { xs: 'stretch', md: 'center' },
          justifyContent: 'space-between',
          mb: 3,
        }}
      >
        <Box>
          <Typography variant="h1" sx={{ fontSize: '1.5rem', fontWeight: 800, color: '#FFFFFF', mb: 0.5 }}>
            Quản Lý Tập Phim & Video Media ({totalCount})
          </Typography>
          <Typography sx={{ fontSize: '0.8125rem', color: '#8C8C8C' }}>
            Chọn bộ anime để xem danh sách tập, tạo/sửa tập và upload video/thumbnail trực tiếp lên S3.
          </Typography>
        </Box>

        <MuiButton
          variant="contained"
          startIcon={<CloudUploadIcon />}
          onClick={onOpenAddModal}
          sx={{
            height: 40,
            backgroundColor: '#E5232F',
            color: '#FFFFFF',
            fontWeight: 700,
            fontSize: '0.875rem',
            '&:hover': { backgroundColor: '#C41D27' },
          }}
        >
          Thêm Tập & Upload Video
        </MuiButton>
      </Stack>

      {/* Anime Selector & Search Input */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{
          p: 2,
          mb: 3,
          borderRadius: '10px',
          backgroundColor: '#141414',
          border: '1px solid #2A2A2A',
          alignItems: { xs: 'stretch', sm: 'center' },
        }}
      >
        <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 280 } }}>
          <Select
            value={selectedAnimeId}
            displayEmpty
            onChange={(e) => onSelectAnimeId(e.target.value)}
            sx={{
              backgroundColor: '#1F1F1F',
              border: '1px solid #2A2A2A',
              height: 38,
              fontSize: '0.8125rem',
            }}
          >
            {animes.length === 0 ? (
              <MenuItem value="" disabled>
                Chưa có anime nào
              </MenuItem>
            ) : (
              animes.map((a) => (
                <MenuItem key={a.id} value={a.id}>
                  {a.title}
                </MenuItem>
              ))
            )}
          </Select>
        </FormControl>

        <TextField
          size="small"
          placeholder="Tìm theo tiêu đề tập hoặc Media UUID..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: '#8C8C8C', fontSize: 20 }} />
                </InputAdornment>
              ),
            },
          }}
          sx={{
            flex: 1,
            '& .MuiOutlinedInput-root': {
              backgroundColor: '#1F1F1F',
              border: '1px solid #2A2A2A',
              height: 38,
              fontSize: '0.8125rem',
            },
          }}
        />
      </Stack>

      {/* Episode Table */}
      <TableContainer
        component={Paper}
        sx={{
          backgroundColor: '#141414',
          border: '1px solid #2A2A2A',
          borderRadius: '12px',
          overflow: 'hidden',
        }}
      >
        <Table sx={{ minWidth: 750 }}>
          <TableHead>
            <TableRow sx={{ backgroundColor: '#1A1A1A' }}>
              <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.75rem', width: 60, textAlign: 'center' }}>TẬP</TableCell>
              <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.75rem' }}>TIÊU ĐỀ TẬP</TableCell>
              <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.75rem' }}>MEDIA ASSET UUID (S3)</TableCell>
              <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.75rem', textAlign: 'center' }}>THỜI LƯỢNG</TableCell>
              <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.75rem', textAlign: 'center' }}>TRẠNG THÁI</TableCell>
              <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.75rem', textAlign: 'center', width: 140 }}>THAO TÁC</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} sx={{ py: 6, textAlign: 'center' }}>
                  <CircularProgress size={28} sx={{ color: '#E5232F' }} />
                </TableCell>
              </TableRow>
            ) : episodes.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} sx={{ py: 5, textAlign: 'center', color: '#8C8C8C' }}>
                  Bộ anime này chưa có tập phim nào.
                </TableCell>
              </TableRow>
            ) : (
              episodes.map((ep) => (
                <TableRow
                  key={ep.id}
                  sx={{
                    borderBottom: '1px solid #1F1F1F',
                    '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.02)' },
                  }}
                >
                  {/* Ep Number */}
                  <TableCell sx={{ textAlign: 'center' }}>
                    <Box
                      sx={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 28,
                        height: 28,
                        borderRadius: '6px',
                        backgroundColor: '#1F1F1F',
                        color: '#E5232F',
                        fontWeight: 800,
                        fontSize: '0.8125rem',
                        border: '1px solid rgba(229, 35, 47, 0.3)',
                      }}
                    >
                      {ep.episodeNumber}
                    </Box>
                  </TableCell>

                  {/* Title */}
                  <TableCell>
                    <Typography sx={{ fontWeight: 700, fontSize: '0.875rem', color: '#FFFFFF', mb: 0.25 }}>
                      {ep.title}
                    </Typography>
                    <Typography sx={{ fontSize: '0.75rem', color: '#8C8C8C', fontFamily: 'monospace' }}>
                      ID: {ep.id}
                    </Typography>
                  </TableCell>

                  {/* Video Media ID */}
                  <TableCell>
                    <Typography
                      sx={{
                        fontSize: '0.75rem',
                        color: ep.videoMediaId ? '#3498DB' : '#6B6B6B',
                        fontFamily: 'monospace',
                        backgroundColor: ep.videoMediaId
                          ? 'rgba(52, 152, 219, 0.08)'
                          : 'rgba(255, 255, 255, 0.04)',
                        px: 1,
                        py: 0.25,
                        borderRadius: '4px',
                        display: 'inline-block',
                        border: ep.videoMediaId
                          ? '1px solid rgba(52, 152, 219, 0.2)'
                          : '1px solid #2A2A2A',
                      }}
                    >
                      {ep.videoMediaId || 'Chưa upload video'}
                    </Typography>
                  </TableCell>

                  {/* Duration */}
                  <TableCell sx={{ textAlign: 'center', color: '#CCCCCC', fontSize: '0.8125rem' }}>
                    {formatDuration(ep.duration)}
                  </TableCell>

                  {/* Status */}
                  <TableCell sx={{ textAlign: 'center' }}>
                    {getStatusBadge(ep.status)}
                  </TableCell>

                  {/* Actions */}
                  <TableCell sx={{ textAlign: 'center' }}>
                    <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'center' }}>
                      <Tooltip title="Xem thử stream video">
                        <IconButton
                          component={Link}
                          href={`/watch/${ep.animeId}/${ep.episodeNumber}`}
                          size="small"
                          sx={{ color: '#E5232F', '&:hover': { backgroundColor: 'rgba(229, 35, 47, 0.15)' } }}
                        >
                          <PlayArrowIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Sửa & upload media">
                        <IconButton
                          size="small"
                          onClick={() => onOpenEditModal(ep)}
                          sx={{ color: '#8C8C8C', '&:hover': { color: '#3498DB' } }}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Xóa tập phim">
                        <IconButton
                          size="small"
                          onClick={() => onDeleteEpisode(ep.id, ep.episodeNumber)}
                          sx={{ color: '#8C8C8C', '&:hover': { color: '#E5232F' } }}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
