'use client';

import React from 'react';
import {
  Box,
  Stack,
  FormControl,
  Select,
  MenuItem,
  Typography,
  IconButton,
  Chip,
  Tooltip,
} from '@mui/material';
import FilterAltIcon from '@mui/icons-material/FilterAlt';
import ViewModuleIcon from '@mui/icons-material/ViewModule';
import ViewListIcon from '@mui/icons-material/ViewList';
import CloseIcon from '@mui/icons-material/Close';
import { CategoryDto } from '@/contracts/anime.contract';
import { SearchViewMode } from '../types/search.types';

interface SearchFiltersBarProps {
  genres: CategoryDto[];
  selectedGenre: string;
  onSelectGenre: (genre: string) => void;
  selectedType: string;
  onSelectType: (type: string) => void;
  selectedStatus: string;
  onSelectStatus: (status: string) => void;
  sortBy: 'relevance' | 'rating' | 'popular' | 'latest';
  onSelectSort: (sort: 'relevance' | 'rating' | 'popular' | 'latest') => void;
  viewMode: SearchViewMode;
  onToggleViewMode: (mode: SearchViewMode) => void;
}

export function SearchFiltersBar({
  genres,
  selectedGenre,
  onSelectGenre,
  selectedType,
  onSelectType,
  selectedStatus,
  onSelectStatus,
  sortBy,
  onSelectSort,
  viewMode,
  onToggleViewMode,
}: SearchFiltersBarProps) {
  const hasActiveFilters =
    selectedGenre !== 'ALL' || selectedType !== 'ALL' || selectedStatus !== 'ALL';

  return (
    <Box
      sx={{
        p: 2,
        borderRadius: '12px',
        backgroundColor: '#141414',
        border: '1px solid #2A2A2A',
        mb: 4,
      }}
    >
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={2}
        sx={{
          alignItems: { xs: 'stretch', md: 'center' },
          justifyContent: 'space-between',
        }}
      >
        {/* Filters Group */}
        <Stack
          direction="row"
          spacing={1.5}
          sx={{
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 1,
          }}
        >
          <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center', mr: 0.5 }}>
            <FilterAltIcon sx={{ color: '#E5232F', fontSize: 18 }} />
            <Typography sx={{ color: '#FFFFFF', fontWeight: 700, fontSize: '0.8125rem' }}>
              Bộ lọc:
            </Typography>
          </Stack>

          {/* 1. Genre Select */}
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <Select
              value={selectedGenre}
              onChange={(e) => onSelectGenre(e.target.value)}
              sx={{
                height: 36,
                fontSize: '0.8125rem',
                backgroundColor: '#1F1F1F',
                color: '#FFFFFF',
                border: '1px solid #2A2A2A',
                borderRadius: '6px',
              }}
            >
              <MenuItem value="ALL">Tất cả thể loại</MenuItem>
              {genres.map((g) => (
                <MenuItem key={g.id} value={g.name}>
                  {g.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* 2. Format Type Select */}
          <FormControl size="small" sx={{ minWidth: 140 }}>
            <Select
              value={selectedType}
              onChange={(e) => onSelectType(e.target.value)}
              sx={{
                height: 36,
                fontSize: '0.8125rem',
                backgroundColor: '#1F1F1F',
                color: '#FFFFFF',
                border: '1px solid #2A2A2A',
                borderRadius: '6px',
              }}
            >
              <MenuItem value="ALL">Tất cả định dạng</MenuItem>
              <MenuItem value="TV">TV Series (Phim bộ)</MenuItem>
              <MenuItem value="MOVIE">Movie (Chiếu rạp)</MenuItem>
              <MenuItem value="OVA">OVA</MenuItem>
              <MenuItem value="SPECIAL">Special</MenuItem>
            </Select>
          </FormControl>

          {/* 3. Status Select */}
          <FormControl size="small" sx={{ minWidth: 140 }}>
            <Select
              value={selectedStatus}
              onChange={(e) => onSelectStatus(e.target.value)}
              sx={{
                height: 36,
                fontSize: '0.8125rem',
                backgroundColor: '#1F1F1F',
                color: '#FFFFFF',
                border: '1px solid #2A2A2A',
                borderRadius: '6px',
              }}
            >
              <MenuItem value="ALL">Tất cả trạng thái</MenuItem>
              <MenuItem value="ONGOING">Đang chiếu</MenuItem>
              <MenuItem value="COMPLETED">Trọn bộ</MenuItem>
              <MenuItem value="UPCOMING">Sắp chiếu</MenuItem>
            </Select>
          </FormControl>

          {/* 4. Sort Select */}
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <Select
              value={sortBy}
              onChange={(e) =>
                onSelectSort(
                  e.target.value as 'relevance' | 'rating' | 'popular' | 'latest'
                )
              }
              sx={{
                height: 36,
                fontSize: '0.8125rem',
                backgroundColor: '#1F1F1F',
                color: '#FFFFFF',
                border: '1px solid #2A2A2A',
                borderRadius: '6px',
              }}
            >
              <MenuItem value="relevance">Độ liên quan cao</MenuItem>
              <MenuItem value="rating">Điểm đánh giá</MenuItem>
              <MenuItem value="popular">Lượt xem nhiều</MenuItem>
              <MenuItem value="latest">Năm phát hành mới</MenuItem>
            </Select>
          </FormControl>
        </Stack>

        {/* View Mode Switcher */}
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'flex-end' }}>
          <Tooltip title="Chế độ xem lưới (Poster Grid)">
            <IconButton
              size="small"
              onClick={() => onToggleViewMode('grid')}
              sx={{
                backgroundColor: viewMode === 'grid' ? '#E5232F' : '#1F1F1F',
                color: viewMode === 'grid' ? '#FFFFFF' : '#8C8C8C',
                border: '1px solid #2A2A2A',
                borderRadius: '6px',
                width: 36,
                height: 36,
                '&:hover': {
                  backgroundColor: viewMode === 'grid' ? '#C41D27' : '#2A2A2A',
                  color: '#FFFFFF',
                },
              }}
            >
              <ViewModuleIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          <Tooltip title="Chế độ xem danh sách chi tiết (Detailed List)">
            <IconButton
              size="small"
              onClick={() => onToggleViewMode('list')}
              sx={{
                backgroundColor: viewMode === 'list' ? '#E5232F' : '#1F1F1F',
                color: viewMode === 'list' ? '#FFFFFF' : '#8C8C8C',
                border: '1px solid #2A2A2A',
                borderRadius: '6px',
                width: 36,
                height: 36,
                '&:hover': {
                  backgroundColor: viewMode === 'list' ? '#C41D27' : '#2A2A2A',
                  color: '#FFFFFF',
                },
              }}
            >
              <ViewListIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Stack>
      </Stack>

      {/* Active Filter Chips */}
      {hasActiveFilters && (
        <Stack
          direction="row"
          spacing={1}
          sx={{
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 1,
            mt: 2,
            pt: 2,
            borderTop: '1px solid #1F1F1F',
          }}
        >
          <Typography sx={{ fontSize: '0.75rem', color: '#8C8C8C' }}>
            Đang lọc theo:
          </Typography>

          {selectedGenre !== 'ALL' && (
            <Chip
              label={`Thể loại: ${selectedGenre}`}
              size="small"
              onDelete={() => onSelectGenre('ALL')}
              deleteIcon={<CloseIcon sx={{ fontSize: 14 }} />}
              sx={{
                height: 26,
                fontSize: '0.75rem',
                backgroundColor: '#1F1F1F',
                color: '#E5232F',
                border: '1px solid rgba(229, 35, 47, 0.4)',
              }}
            />
          )}

          {selectedType !== 'ALL' && (
            <Chip
              label={`Định dạng: ${selectedType}`}
              size="small"
              onDelete={() => onSelectType('ALL')}
              deleteIcon={<CloseIcon sx={{ fontSize: 14 }} />}
              sx={{
                height: 26,
                fontSize: '0.75rem',
                backgroundColor: '#1F1F1F',
                color: '#E5232F',
                border: '1px solid rgba(229, 35, 47, 0.4)',
              }}
            />
          )}

          {selectedStatus !== 'ALL' && (
            <Chip
              label={`Trạng thái: ${selectedStatus === 'ONGOING' ? 'Đang chiếu' : 'Trọn bộ'}`}
              size="small"
              onDelete={() => onSelectStatus('ALL')}
              deleteIcon={<CloseIcon sx={{ fontSize: 14 }} />}
              sx={{
                height: 26,
                fontSize: '0.75rem',
                backgroundColor: '#1F1F1F',
                color: '#E5232F',
                border: '1px solid rgba(229, 35, 47, 0.4)',
              }}
            />
          )}
        </Stack>
      )}
    </Box>
  );
}
