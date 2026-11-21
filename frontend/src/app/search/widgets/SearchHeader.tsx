'use client';

import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  TextField,
  InputAdornment,
  IconButton,
  Stack,
  Chip,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import { Button } from '@/components/ui';
import { POPULAR_SEARCH_SUGGESTIONS } from '../types/search.types';

interface SearchHeaderProps {
  query: string;
  onSearch: (searchTerm: string) => void;
  totalCount: number;
}

export function SearchHeader({ query, onSearch, totalCount }: SearchHeaderProps) {
  const [inputValue, setInputValue] = useState(query);

  useEffect(() => {
    setInputValue(query);
  }, [query]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    onSearch(inputValue);
  };

  const handleClear = () => {
    setInputValue('');
    onSearch('');
  };

  return (
    <Box sx={{ mb: 4 }}>
      <Typography
        variant="h1"
        sx={{
          fontSize: { xs: '1.75rem', sm: '2.25rem', md: '2.5rem' },
          fontWeight: 800,
          color: '#FFFFFF',
          letterSpacing: '-0.02em',
          mb: 1.5,
        }}
      >
        KẾT QUẢ TÌM KIẾM ANIME
      </Typography>

      {/* Main Search Input Form */}
      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{
          display: 'flex',
          gap: 1.5,
          maxWidth: 800,
          mb: 2,
        }}
      >
        <TextField
          fullWidth
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Nhập tên anime, studio, nhân vật, tác giả..."
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: '#E5232F', fontSize: 24 }} />
                </InputAdornment>
              ),
              endAdornment: inputValue ? (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={handleClear} sx={{ color: '#8C8C8C' }}>
                    <ClearIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ) : null,
            },
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              height: 48,
              fontSize: '1rem',
              backgroundColor: '#141414',
              borderRadius: '8px',
              border: '1px solid #2A2A2A',
              '&:hover': { borderColor: '#4A4A4A' },
              '&.Mui-focused': { borderColor: '#E5232F' },
            },
          }}
        />

        <Button
          type="submit"
          variant="primary"
          sx={{
            height: 48,
            px: { xs: 2.5, sm: 4 },
            fontSize: '0.9375rem',
            fontWeight: 700,
            whiteSpace: 'nowrap',
          }}
        >
          Tìm kiếm
        </Button>
      </Box>

      {/* Popular Suggestions Chips */}
      <Stack
        direction="row"
        spacing={1}
        sx={{
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 0.75,
          mb: 2,
        }}
      >
        <Typography sx={{ fontSize: '0.8125rem', color: '#8C8C8C', fontWeight: 600 }}>
          Gợi ý tìm kiếm nhanh:
        </Typography>
        {POPULAR_SEARCH_SUGGESTIONS.map((sug) => (
          <Chip
            key={sug}
            label={sug}
            size="small"
            onClick={() => {
              setInputValue(sug);
              onSearch(sug);
            }}
            sx={{
              backgroundColor: '#1F1F1F',
              color: '#B3B3B3',
              fontSize: '0.75rem',
              height: 26,
              border: '1px solid #2A2A2A',
              cursor: 'pointer',
              '&:hover': {
                backgroundColor: '#2A2A2A',
                color: '#FFFFFF',
                borderColor: '#E5232F',
              },
            }}
          />
        ))}
      </Stack>

      {/* Result Status */}
      {query ? (
        <Typography sx={{ fontSize: '0.9375rem', color: '#B3B3B3' }}>
          Tìm thấy <strong style={{ color: '#FFFFFF' }}>{totalCount}</strong> kết quả phù hợp cho từ khóa{' '}
          <strong style={{ color: '#E5232F' }}>&quot;{query}&quot;</strong>
        </Typography>
      ) : (
        <Typography sx={{ fontSize: '0.9375rem', color: '#B3B3B3' }}>
          Đang hiển thị toàn bộ <strong style={{ color: '#FFFFFF' }}>{totalCount}</strong> bộ anime trong thư viện.
        </Typography>
      )}
    </Box>
  );
}
