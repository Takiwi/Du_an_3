'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import {
  Box,
  TextField,
  InputAdornment,
  IconButton,
  Typography,
  Stack,
  Chip,
  Paper,
  ClickAwayListener,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import StarIcon from '@mui/icons-material/Star';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import WhatshotIcon from '@mui/icons-material/Whatshot';
import { Button } from '@/components/ui';
import { useAnimeSearchControllerSearch } from '@/generated/search/search/search';
import { useCategoryControllerGetCategories } from '@/generated/anime/category/category';
import { mapAnimeDtoToDetail } from '@/libs/utils/anime-mapper.util';

const DEFAULT_TRENDING_KEYWORDS = [
  'Action',
  'Romance',
  'Fantasy',
  'Comedy',
  'Shounen',
  'Isekai',
];

export default function HomeSearchBar() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedTerm, setDebouncedTerm] = useState('');
  const [isOpenDropdown, setIsOpenDropdown] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedTerm(searchTerm.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const { data: searchRes } = useAnimeSearchControllerSearch(
    { title: debouncedTerm, limit: 5, page: 1 },
    { query: { enabled: debouncedTerm.length > 0 } }
  );

  const { data: categoriesRes } = useCategoryControllerGetCategories();

  const quickKeywords = useMemo(() => {
    const cats = categoriesRes?.data ?? [];
    if (cats.length > 0) {
      return cats.slice(0, 8).map((c) => c.title);
    }
    return DEFAULT_TRENDING_KEYWORDS;
  }, [categoriesRes]);

  const liveResults = useMemo(() => {
    const items = searchRes?.data?.items ?? [];
    return items.slice(0, 5).map(mapAnimeDtoToDetail);
  }, [searchRes]);

  const handleSearchSubmit = (keyword?: string) => {
    const term = (keyword !== undefined ? keyword : searchTerm).trim();
    if (term) {
      setIsOpenDropdown(false);
      router.push(`/search?q=${encodeURIComponent(term)}`);
    }
  };

  const handleClear = () => {
    setSearchTerm('');
    setIsOpenDropdown(false);
  };

  return (
    <ClickAwayListener onClickAway={() => setIsOpenDropdown(false)}>
      <Box
        ref={searchContainerRef}
        sx={{
          position: 'relative',
          mb: 5,
          p: { xs: 2.5, md: 3 },
          borderRadius: '16px',
          backgroundColor: '#141414',
          border: '1px solid #2A2A2A',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.45)',
        }}
      >
        {/* Title & Description */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1}
          sx={{
            alignItems: { xs: 'flex-start', sm: 'center' },
            justifyContent: 'space-between',
            mb: 2,
          }}
        >
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <Box
              sx={{
                width: 32,
                height: 32,
                borderRadius: '8px',
                backgroundColor: 'rgba(229, 35, 47, 0.15)',
                color: '#E5232F',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <SearchIcon sx={{ fontSize: 20 }} />
            </Box>
            <Typography
              variant="h2"
              sx={{
                fontSize: { xs: '1.125rem', md: '1.25rem' },
                fontWeight: 700,
                color: '#FFFFFF',
              }}
            >
              Tìm Kiếm Anime Nhanh
            </Typography>
          </Stack>

          <Typography sx={{ fontSize: '0.8125rem', color: '#8C8C8C' }}>
            Hơn 1,000+ tập anime chất lượng cao Vietsub & Thuyết minh
          </Typography>
        </Stack>

        {/* Input Form */}
        <Box
          component="form"
          onSubmit={(e) => {
            e.preventDefault();
            handleSearchSubmit();
          }}
          sx={{ position: 'relative', mb: 2 }}
        >
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <TextField
              fullWidth
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setIsOpenDropdown(true);
              }}
              onFocus={() => {
                if (searchTerm.trim()) setIsOpenDropdown(true);
              }}
              placeholder="Nhập tên anime, nhân vật, thể loại, studio..."
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ color: '#E5232F', fontSize: 22 }} />
                    </InputAdornment>
                  ),
                  endAdornment: searchTerm ? (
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
                  fontSize: '0.9375rem',
                  backgroundColor: '#0A0A0A',
                  borderRadius: '8px',
                  border: '1px solid #2A2A2A',
                  transition: 'border-color 150ms ease, box-shadow 150ms ease',
                  '&:hover': { borderColor: '#4A4A4A' },
                  '&.Mui-focused': {
                    borderColor: '#E5232F',
                    boxShadow: '0 0 12px rgba(229, 35, 47, 0.25)',
                  },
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
              Tìm Kiếm
            </Button>
          </Stack>

          {/* Live Auto-Suggest Floating Dropdown */}
          {isOpenDropdown && searchTerm.trim() && (
            <Paper
              sx={{
                position: 'absolute',
                top: 54,
                left: 0,
                right: 0,
                zIndex: 1200,
                backgroundColor: '#141414',
                border: '1px solid #2A2A2A',
                borderRadius: '10px',
                boxShadow: '0 16px 40px rgba(0, 0, 0, 0.8)',
                overflow: 'hidden',
              }}
            >
              {liveResults.length > 0 ? (
                <Box>
                  <Box sx={{ px: 2, py: 1, borderBottom: '1px solid #1F1F1F' }}>
                    <Typography sx={{ fontSize: '0.75rem', color: '#8C8C8C', fontWeight: 600 }}>
                      GỢI Ý TÌM KIẾM HÀNG ĐẦU ({liveResults.length})
                    </Typography>
                  </Box>

                  {liveResults.map((anime) => (
                    <Box
                      key={anime.id}
                      component={Link}
                      href={`/anime/${anime.id}`}
                      onClick={() => setIsOpenDropdown(false)}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2,
                        p: 1.5,
                        textDecoration: 'none',
                        borderBottom: '1px solid #1F1F1F',
                        transition: 'background-color 150ms ease',
                        '&:hover': {
                          backgroundColor: '#1F1F1F',
                          '& .anime-title': { color: '#E5232F' },
                        },
                      }}
                    >
                      <Box
                        sx={{
                          position: 'relative',
                          width: 44,
                          height: 60,
                          borderRadius: '4px',
                          overflow: 'hidden',
                          flexShrink: 0,
                          backgroundColor: '#0A0A0A',
                        }}
                      >
                        <Image
                          src={anime.posterUrl}
                          alt={anime.title}
                          fill
                          style={{ objectFit: 'cover' }}
                        />
                      </Box>

                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography
                          className="anime-title"
                          noWrap
                          sx={{
                            fontWeight: 700,
                            fontSize: '0.875rem',
                            color: '#FFFFFF',
                            transition: 'color 150ms ease',
                          }}
                        >
                          {anime.title}
                        </Typography>
                        <Typography
                          noWrap
                          sx={{ fontSize: '0.75rem', color: '#8C8C8C', mb: 0.25 }}
                        >
                          {anime.studios[0]} • {anime.type} • {anime.season} {anime.year}
                        </Typography>
                        <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
                          <StarIcon sx={{ color: '#F5A623', fontSize: 13 }} />
                          <Typography sx={{ color: '#F5A623', fontWeight: 700, fontSize: '0.75rem' }}>
                            {anime.rating.toFixed(1)}
                          </Typography>
                          <Typography sx={{ color: '#6B6B6B', fontSize: '0.6875rem', ml: 0.5 }}>
                            ({anime.categories.slice(0, 2).join(', ')})
                          </Typography>
                        </Stack>
                      </Box>

                      <Chip
                        label={anime.type}
                        size="small"
                        sx={{
                          height: 20,
                          fontSize: '0.6875rem',
                          backgroundColor: '#262626',
                          color: '#B3B3B3',
                        }}
                      />
                    </Box>
                  ))}

                  <Box
                    onClick={() => handleSearchSubmit()}
                    sx={{
                      p: 1.5,
                      textAlign: 'center',
                      cursor: 'pointer',
                      backgroundColor: 'rgba(229, 35, 47, 0.08)',
                      transition: 'background-color 150ms ease',
                      '&:hover': { backgroundColor: 'rgba(229, 35, 47, 0.16)' },
                    }}
                  >
                    <Stack
                      direction="row"
                      spacing={1}
                      sx={{ alignItems: 'center', justifyContent: 'center' }}
                    >
                      <Typography sx={{ color: '#E5232F', fontWeight: 700, fontSize: '0.8125rem' }}>
                        Xem tất cả kết quả cho &quot;{searchTerm}&quot;
                      </Typography>
                      <ArrowForwardIcon sx={{ color: '#E5232F', fontSize: 16 }} />
                    </Stack>
                  </Box>
                </Box>
              ) : (
                <Box sx={{ p: 2, textAlign: 'center' }}>
                  <Typography sx={{ color: '#8C8C8C', fontSize: '0.875rem' }}>
                    Không có gợi ý tức thì cho &quot;{searchTerm}&quot;. Bấm <strong>Tìm Kiếm</strong> để tra cứu toàn bộ cơ sở dữ liệu.
                  </Typography>
                </Box>
              )}
            </Paper>
          )}
        </Box>

        {/* Quick Trending Tags Row */}
        <Stack
          direction="row"
          spacing={1}
          sx={{
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 0.75,
          }}
        >
          <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', mr: 0.5 }}>
            <WhatshotIcon sx={{ color: '#E5232F', fontSize: 16 }} />
            <Typography sx={{ fontSize: '0.8125rem', color: '#8C8C8C', fontWeight: 600 }}>
              Tìm kiếm thịnh hành:
            </Typography>
          </Stack>

          {quickKeywords.map((tag) => (
            <Chip
              key={tag}
              label={tag}
              size="small"
              onClick={() => handleSearchSubmit(tag)}
              sx={{
                height: 26,
                fontSize: '0.75rem',
                backgroundColor: '#1F1F1F',
                color: '#CCCCCC',
                border: '1px solid #2A2A2A',
                cursor: 'pointer',
                transition: 'all 150ms ease',
                '&:hover': {
                  backgroundColor: '#2A2A2A',
                  color: '#FFFFFF',
                  borderColor: '#E5232F',
                },
              }}
            />
          ))}
        </Stack>
      </Box>
    </ClickAwayListener>
  );
}
