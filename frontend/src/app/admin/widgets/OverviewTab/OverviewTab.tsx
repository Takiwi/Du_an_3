'use client';

import React from 'react';
import {
  Box,
  Typography,
  Grid,
  Stack,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button as MuiButton,
} from '@mui/material';
import MovieIcon from '@mui/icons-material/Movie';
import VideoLibraryIcon from '@mui/icons-material/VideoLibrary';
import PeopleIcon from '@mui/icons-material/People';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import AutorenewIcon from '@mui/icons-material/Autorenew';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import AddIcon from '@mui/icons-material/Add';
import { AdminStats, AdminEpisodeItem, AdminTabType } from '../../types/admin.types';

interface OverviewTabProps {
  stats: AdminStats;
  episodes: AdminEpisodeItem[];
  onNavigateTab: (tab: AdminTabType) => void;
  onOpenAddAnime: () => void;
  onOpenAddEpisode: () => void;
}

export function OverviewTab({
  stats,
  episodes,
  onNavigateTab,
  onOpenAddAnime,
  onOpenAddEpisode,
}: OverviewTabProps) {
  const kpis = [
    {
      title: 'TỔNG SỐ ANIME',
      value: stats.totalAnimes,
      change: '+8 bộ mới tháng này',
      icon: <MovieIcon sx={{ fontSize: 24, color: '#E5232F' }} />,
      bg: 'rgba(229, 35, 47, 0.1)',
      border: 'rgba(229, 35, 47, 0.25)',
    },
    {
      title: 'TỔNG SỐ TẬP PHIM',
      value: stats.totalEpisodes.toLocaleString(),
      change: '+42 tập tuần này',
      icon: <VideoLibraryIcon sx={{ fontSize: 24, color: '#3498DB' }} />,
      bg: 'rgba(52, 152, 219, 0.1)',
      border: 'rgba(52, 152, 219, 0.25)',
    },
    {
      title: 'NGƯỜI DÙNG HOẠT ĐỘNG',
      value: stats.totalUsers.toLocaleString(),
      change: '+1,240 thành viên mới',
      icon: <PeopleIcon sx={{ fontSize: 24, color: '#2ECC71' }} />,
      bg: 'rgba(46, 204, 113, 0.1)',
      border: 'rgba(46, 204, 113, 0.25)',
    },
    {
      title: 'LƯỢT XEM & STREAM',
      value: `${(stats.totalViews / 1000000).toFixed(2)}M`,
      change: `Băng thông: ${(stats.bandwidthUsageGb / 1000).toFixed(1)} TB`,
      icon: <CloudUploadIcon sx={{ fontSize: 24, color: '#F1C40F' }} />,
      bg: 'rgba(241, 196, 15, 0.1)',
      border: 'rgba(241, 196, 15, 0.25)',
    },
  ];

  const getStatusBadge = (status: AdminEpisodeItem['status']) => {
    switch (status) {
      case 'READY':
        return (
          <Chip
            icon={<CheckCircleIcon sx={{ fontSize: '14px !important', color: '#2ECC71 !important' }} />}
            label="Sẵn sàng (1080p, 720p, 480p)"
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
            icon={<AutorenewIcon sx={{ fontSize: '14px !important', color: '#F1C40F !important' }} />}
            label="Đang transcode HLS..."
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
      case 'PENDING':
        return (
          <Chip
            icon={<HourglassEmptyIcon sx={{ fontSize: '14px !important', color: '#8C8C8C !important' }} />}
            label="Chờ xử lý hàng đợi"
            size="small"
            sx={{
              backgroundColor: '#1F1F1F',
              color: '#B3B3B3',
              border: '1px solid #2A2A2A',
              fontSize: '0.6875rem',
            }}
          />
        );
      default:
        return null;
    }
  };

  return (
    <Box>
      {/* 1. Header Toolbar with Quick Actions */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{
          alignItems: { xs: 'flex-start', sm: 'center' },
          justifyContent: 'space-between',
          mb: 4,
        }}
      >
        <Box>
          <Typography variant="h1" sx={{ fontSize: '1.5rem', fontWeight: 800, color: '#FFFFFF', mb: 0.5 }}>
            Bảng Điều Khiển Tổng Quan
          </Typography>
          <Typography sx={{ fontSize: '0.8125rem', color: '#8C8C8C' }}>
            Giám sát số liệu anime, lượt phát trực tiếp, người dùng và tiến trình xử lý video media.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          <MuiButton
            variant="contained"
            size="small"
            startIcon={<AddIcon />}
            onClick={onOpenAddAnime}
            sx={{
              height: 38,
              backgroundColor: '#E5232F',
              color: '#FFFFFF',
              fontWeight: 700,
              fontSize: '0.8125rem',
              '&:hover': { backgroundColor: '#C41D27' },
            }}
          >
            Thêm Anime
          </MuiButton>

          <MuiButton
            variant="outlined"
            size="small"
            startIcon={<CloudUploadIcon />}
            onClick={onOpenAddEpisode}
            sx={{
              height: 38,
              borderColor: '#2A2A2A',
              color: '#FFFFFF',
              fontWeight: 600,
              fontSize: '0.8125rem',
              backgroundColor: '#181818',
              '&:hover': { backgroundColor: '#222222', borderColor: '#4A4A4A' },
            }}
          >
            Upload Tập Phim
          </MuiButton>
        </Stack>
      </Stack>

      {/* 2. KPI Cards Grid */}
      <Grid container spacing={2.5} sx={{ mb: 4 }}>
        {kpis.map((kpi) => (
          <Grid key={kpi.title} size={{ xs: 12, sm: 6, lg: 3 }}>
            <Box
              sx={{
                p: 2.5,
                borderRadius: '12px',
                backgroundColor: '#141414',
                border: `1px solid ${kpi.border}`,
                boxShadow: '0 4px 16px rgba(0, 0, 0, 0.4)',
              }}
            >
              <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
                <Typography sx={{ fontSize: '0.6875rem', fontWeight: 700, color: '#8C8C8C', letterSpacing: 0.5 }}>
                  {kpi.title}
                </Typography>
                <Box
                  sx={{
                    width: 38,
                    height: 38,
                    borderRadius: '8px',
                    backgroundColor: kpi.bg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {kpi.icon}
                </Box>
              </Stack>

              <Typography sx={{ fontSize: '1.75rem', fontWeight: 900, color: '#FFFFFF', mb: 0.5 }}>
                {kpi.value}
              </Typography>

              <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
                <TrendingUpIcon sx={{ fontSize: 14, color: '#2ECC71' }} />
                <Typography sx={{ fontSize: '0.75rem', color: '#B3B3B3' }}>
                  {kpi.change}
                </Typography>
              </Stack>
            </Box>
          </Grid>
        ))}
      </Grid>

      {/* 3. Video Transcoding Queue Table */}
      <Box sx={{ mb: 4 }}>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Typography sx={{ fontSize: '1rem', fontWeight: 700, color: '#FFFFFF' }}>
            Hàng Đợi Xử Lý Video (HLS Transcoding Pipeline)
          </Typography>
          <MuiButton
            size="small"
            onClick={() => onNavigateTab('episodes')}
            sx={{ fontSize: '0.75rem', color: '#E5232F' }}
          >
            Xem tất cả tập phim →
          </MuiButton>
        </Stack>

        <TableContainer component={Paper} sx={{ backgroundColor: '#141414', border: '1px solid #2A2A2A', borderRadius: '10px' }}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ backgroundColor: '#181818' }}>
                <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.75rem' }}>ANIME</TableCell>
                <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.75rem' }}>TẬP PHIM</TableCell>
                <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.75rem' }}>VIDEO MEDIA ASSET ID</TableCell>
                <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.75rem' }}>TRẠNG THÁI</TableCell>
                <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.75rem' }}>NGÀY TẠO</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {episodes.slice(0, 5).map((ep) => (
                <TableRow key={ep.id} sx={{ borderBottom: '1px solid #1F1F1F' }}>
                  <TableCell sx={{ color: '#FFFFFF', fontWeight: 600, fontSize: '0.8125rem' }}>
                    {ep.animeTitle}
                  </TableCell>
                  <TableCell sx={{ color: '#CCCCCC', fontSize: '0.8125rem' }}>
                    Tập {ep.episodeNumber}: {ep.title}
                  </TableCell>
                  <TableCell sx={{ color: '#8C8C8C', fontSize: '0.75rem', fontFamily: 'monospace' }}>
                    {ep.videoMediaId}
                  </TableCell>
                  <TableCell>{getStatusBadge(ep.status)}</TableCell>
                  <TableCell sx={{ color: '#6B6B6B', fontSize: '0.75rem' }}>
                    {ep.createdAt}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </Box>
  );
}
