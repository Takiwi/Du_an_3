'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Box,
  Typography,
  Stack,
  TextField,
  InputAdornment,
  FormControl,
  Select,
  MenuItem,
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
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import StarIcon from '@mui/icons-material/Star';
import { CircularProgress } from '@mui/material';
import { AdminAnimeItem } from '../../types/admin.types';

interface AnimesTabProps {
  animes: AdminAnimeItem[];
  totalCount: number;
  isLoading?: boolean;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  formatFilter: string;
  onFormatFilterChange: (f: string) => void;
  onOpenAddModal: () => void;
  onOpenEditModal: (anime: AdminAnimeItem) => void;
  onDeleteAnime: (id: string, title: string) => void;
}

export function AnimesTab({
  animes,
  totalCount,
  isLoading = false,
  searchQuery,
  onSearchChange,
  formatFilter,
  onFormatFilterChange,
  onOpenAddModal,
  onOpenEditModal,
  onDeleteAnime,
}: AnimesTabProps) {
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
            Quản Lý Thư Viện Anime ({totalCount})
          </Typography>
          <Typography sx={{ fontSize: '0.8125rem', color: '#8C8C8C' }}>
            Thêm, sửa, xóa thông tin tác phẩm anime, phân loại định dạng và quản lý trạng thái chiếu.
          </Typography>
        </Box>

        <MuiButton
          variant="contained"
          startIcon={<AddIcon />}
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
          Thêm Anime Mới
        </MuiButton>
      </Stack>

      {/* Filter Row */}
      <Box
        sx={{
          p: 2,
          mb: 3,
          borderRadius: '10px',
          backgroundColor: '#141414',
          border: '1px solid #2A2A2A',
        }}
      >
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          sx={{
            alignItems: { xs: 'stretch', sm: 'center' },
            justifyContent: 'space-between',
          }}
        >
          <TextField
            size="small"
            placeholder="Tìm theo tên anime hoặc tên tiếng Nhật..."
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
              width: { xs: '100%', sm: 320 },
              '& .MuiOutlinedInput-root': {
                backgroundColor: '#1F1F1F',
                border: '1px solid #2A2A2A',
                height: 38,
                fontSize: '0.8125rem',
              },
            }}
          />

          <FormControl size="small" sx={{ minWidth: 160 }}>
            <Select
              value={formatFilter}
              onChange={(e) => onFormatFilterChange(e.target.value)}
              sx={{
                height: 38,
                fontSize: '0.8125rem',
                backgroundColor: '#1F1F1F',
                border: '1px solid #2A2A2A',
                color: '#FFFFFF',
              }}
            >
              <MenuItem value="ALL">Tất cả định dạng</MenuItem>
              <MenuItem value="TV">TV Series</MenuItem>
              <MenuItem value="MOVIE">Movie (Chiếu rạp)</MenuItem>
              <MenuItem value="OVA">OVA</MenuItem>
              <MenuItem value="SPECIAL">Special</MenuItem>
            </Select>
          </FormControl>
        </Stack>
      </Box>

      {/* Anime Table */}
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
              <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.75rem', width: 70 }}>POSTER</TableCell>
              <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.75rem' }}>TỰA ANIME</TableCell>
              <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.75rem', textAlign: 'center' }}>ĐỊNH DẠNG</TableCell>
              <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.75rem', textAlign: 'center' }}>MÙA / NĂM</TableCell>
              <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.75rem', textAlign: 'center' }}>SỐ TẬP</TableCell>
              <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.75rem', textAlign: 'center' }}>ĐIỂM</TableCell>
              <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.75rem', textAlign: 'center' }}>TRẠNG THÁI</TableCell>
              <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.75rem', textAlign: 'center', width: 140 }}>THAO TÁC</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={8} sx={{ py: 6, textAlign: 'center' }}>
                  <CircularProgress size={28} sx={{ color: '#E5232F' }} />
                </TableCell>
              </TableRow>
            ) : animes.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} sx={{ py: 5, textAlign: 'center', color: '#8C8C8C' }}>
                  Chưa có bộ anime nào khớp với bộ lọc.
                </TableCell>
              </TableRow>
            ) : (
              animes.map((anime) => (
              <TableRow
                key={anime.id}
                sx={{
                  borderBottom: '1px solid #1F1F1F',
                  '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.02)' },
                }}
              >
                {/* Poster */}
                <TableCell>
                  <Box
                    sx={{
                      position: 'relative',
                      width: 44,
                      height: 60,
                      borderRadius: '4px',
                      overflow: 'hidden',
                      backgroundColor: '#0A0A0A',
                    }}
                  >
                    <Image src={anime.posterUrl} alt={anime.title} fill style={{ objectFit: 'cover' }} />
                  </Box>
                </TableCell>

                {/* Title */}
                <TableCell>
                  <Typography sx={{ fontWeight: 700, fontSize: '0.875rem', color: '#FFFFFF', mb: 0.25 }}>
                    {anime.title}
                  </Typography>
                  <Typography sx={{ fontSize: '0.75rem', color: '#6B6B6B' }}>
                    {anime.categories.slice(0, 2).join(', ') || 'Chưa phân loại'} • Studio: {anime.studios[0] || 'Chưa rõ'}
                  </Typography>
                </TableCell>

                {/* Type */}
                <TableCell sx={{ textAlign: 'center' }}>
                  <Chip
                    label={anime.type}
                    size="small"
                    sx={{
                      height: 22,
                      fontSize: '0.6875rem',
                      fontWeight: 700,
                      backgroundColor: '#1F1F1F',
                      color: '#E5232F',
                      border: '1px solid rgba(229, 35, 47, 0.3)',
                    }}
                  />
                </TableCell>

                {/* Season & Year */}
                <TableCell sx={{ textAlign: 'center', color: '#CCCCCC', fontSize: '0.8125rem' }}>
                  {anime.season} {anime.year}
                </TableCell>

                {/* Total Episodes */}
                <TableCell sx={{ textAlign: 'center', color: '#CCCCCC', fontSize: '0.8125rem' }}>
                  {anime.totalEpisodes ? `${anime.totalEpisodes} tập` : 'Chưa rõ'}
                </TableCell>

                {/* Rating */}
                <TableCell sx={{ textAlign: 'center' }}>
                  <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', justifyContent: 'center' }}>
                    <StarIcon sx={{ color: '#F5A623', fontSize: 14 }} />
                    <Typography sx={{ color: '#FFFFFF', fontWeight: 700, fontSize: '0.8125rem' }}>
                      {anime.rating.toFixed(1)}
                    </Typography>
                  </Stack>
                </TableCell>

                {/* Status */}
                <TableCell sx={{ textAlign: 'center' }}>
                  <Chip
                    label={anime.status === 'ONGOING' ? 'Đang chiếu' : 'Trọn bộ'}
                    size="small"
                    sx={{
                      height: 22,
                      fontSize: '0.6875rem',
                      fontWeight: 700,
                      backgroundColor:
                        anime.status === 'ONGOING'
                          ? 'rgba(46, 204, 113, 0.12)'
                          : 'rgba(52, 152, 219, 0.12)',
                      color: anime.status === 'ONGOING' ? '#2ECC71' : '#3498DB',
                      border:
                        anime.status === 'ONGOING'
                          ? '1px solid rgba(46, 204, 113, 0.3)'
                          : '1px solid rgba(52, 152, 219, 0.3)',
                    }}
                  />
                </TableCell>

                {/* Actions */}
                <TableCell sx={{ textAlign: 'center' }}>
                  <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'center' }}>
                    <Tooltip title="Xem trang chi tiết">
                      <IconButton
                        component={Link}
                        href={`/anime/${anime.id}`}
                        size="small"
                        sx={{ color: '#8C8C8C', '&:hover': { color: '#FFFFFF' } }}
                      >
                        <VisibilityIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Chỉnh sửa anime">
                      <IconButton
                        size="small"
                        onClick={() => onOpenEditModal(anime)}
                        sx={{ color: '#8C8C8C', '&:hover': { color: '#3498DB' } }}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Xóa anime">
                      <IconButton
                        size="small"
                        onClick={() => onDeleteAnime(anime.id, anime.title)}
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
