'use client';

import React from 'react';
import {
  Box,
  Typography,
  Avatar,
  Stack,
  Chip,
  IconButton,
  Button,
  Tabs,
  Tab,
  Tooltip,
} from '@mui/material';
import {
  PhotoCamera as CameraIcon,
  VerifiedUser as VerifiedIcon,
  WorkspacePremium as VipIcon,
  CalendarMonth as CalendarIcon,
  Dashboard as OverviewIcon,
  Bookmark as BookmarkIcon,
  History as HistoryIcon,
  Settings as SettingsIcon,
  Star as StarIcon,
  PlayCircle as PlayIcon,
  AccessTime as TimeIcon,
} from '@mui/icons-material';
import {
  UserProfileData,
  UserStats,
  ProfileTabType,
} from '../../types/profile.types';

interface ProfileHeaderProps {
  profile: UserProfileData;
  stats: UserStats;
  activeTab: ProfileTabType;
  onTabChange: (newTab: ProfileTabType) => void;
  onOpenAvatarPicker: () => void;
}

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  profile,
  stats,
  activeTab,
  onTabChange,
  onOpenAvatarPicker,
}) => {
  return (
    <Box
      sx={{
        bgcolor: '#141414',
        border: '1px solid #2A2A2A',
        borderRadius: 4,
        overflow: 'hidden',
        mb: 4,
        boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
      }}
    >
      {/* Cover Banner */}
      <Box
        sx={{
          height: { xs: 150, sm: 220, md: 260 },
          width: '100%',
          backgroundImage: `url(${profile.bannerUrl})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          position: 'relative',
          '&::after': {
            content: '""',
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(to top, rgba(20,20,20,1) 0%, rgba(20,20,20,0.4) 60%, transparent 100%)',
          },
        }}
      />

      {/* Profile Main Info Section */}
      <Box sx={{ px: { xs: 2.5, sm: 4 }, pt: 0, pb: 2 }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={{ xs: 2, md: 3 }}
          sx={{
            alignItems: { xs: 'center', md: 'flex-end' },
            justifyContent: 'space-between',
            mt: { xs: -7, sm: -8, md: -9 },
            position: 'relative',
            zIndex: 2,
            mb: 3,
          }}
        >
          {/* Avatar & User Info */}
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2.5}
            sx={{
              alignItems: { xs: 'center', sm: 'flex-end' },
              textAlign: { xs: 'center', sm: 'left' },
            }}
          >
            {/* Avatar with Camera Overlay */}
            <Box sx={{ position: 'relative' }}>
              <Avatar
                src={profile.avatarUrl}
                alt={profile.username}
                sx={{
                  width: { xs: 105, sm: 130 },
                  height: { xs: 105, sm: 130 },
                  border: '4px solid #141414',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.6)',
                }}
              />
              <Tooltip title="Đổi ảnh đại diện">
                <IconButton
                  onClick={onOpenAvatarPicker}
                  sx={{
                    position: 'absolute',
                    bottom: 4,
                    right: 4,
                    bgcolor: '#E5232F',
                    color: '#fff',
                    p: 0.8,
                    boxShadow: '0 4px 10px rgba(0,0,0,0.5)',
                    '&:hover': { bgcolor: '#ff2d3d' },
                  }}
                >
                  <CameraIcon sx={{ fontSize: 18 }} />
                </IconButton>
              </Tooltip>
            </Box>

            {/* Username, Email, Badges */}
            <Box sx={{ pb: 0.5 }}>
              <Stack
                direction="row"
                spacing={1}
                sx={{
                  alignItems: 'center',
                  justifyContent: { xs: 'center', sm: 'flex-start' },
                  mb: 0.5,
                  flexWrap: 'wrap',
                  gap: 1,
                }}
              >
                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: 800,
                    fontSize: { xs: '1.4rem', sm: '1.8rem' },
                    color: '#fff',
                  }}
                >
                  {profile.username}
                </Typography>

                <Chip
                  icon={<VipIcon sx={{ fontSize: 16, color: '#ffd700 !important' }} />}
                  label="VIP Otaku"
                  size="small"
                  sx={{
                    bgcolor: 'rgba(255, 215, 0, 0.15)',
                    color: '#ffd700',
                    fontWeight: 700,
                    fontSize: '0.75rem',
                    border: '1px solid rgba(255, 215, 0, 0.3)',
                  }}
                />

                <Chip
                  icon={<VerifiedIcon sx={{ fontSize: 14, color: '#4caf50 !important' }} />}
                  label="Đã xác thực"
                  size="small"
                  sx={{
                    bgcolor: 'rgba(76, 175, 80, 0.15)',
                    color: '#4caf50',
                    fontWeight: 600,
                    fontSize: '0.72rem',
                  }}
                />
              </Stack>

              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)', mb: 0.8 }}>
                {profile.email}
              </Typography>

              {profile.bio && (
                <Typography
                  variant="body2"
                  sx={{
                    color: 'rgba(255,255,255,0.85)',
                    maxWidth: 540,
                    lineHeight: 1.5,
                    fontSize: '0.85rem',
                  }}
                >
                  {profile.bio}
                </Typography>
              )}

              <Stack
                direction="row"
                spacing={1}
                sx={{
                  alignItems: 'center',
                  justifyContent: { xs: 'center', sm: 'flex-start' },
                  mt: 0.8,
                  color: 'rgba(255,255,255,0.5)',
                  fontSize: '0.78rem',
                }}
              >
                <CalendarIcon sx={{ fontSize: 15 }} />
                <span>Thành viên từ {profile.joinedAt}</span>
              </Stack>
            </Box>
          </Stack>

          {/* 4 Stat Cards */}
          <Stack
            direction="row"
            spacing={1.5}
            sx={{
              flexWrap: 'wrap',
              justifyContent: { xs: 'center', md: 'flex-end' },
              gap: 1.5,
            }}
          >
            {/* Stat: Bookmarks */}
            <Box
              sx={{
                bgcolor: 'rgba(255,255,255,0.04)',
                border: '1px solid #262626',
                borderRadius: 2.5,
                p: { xs: 1.2, sm: 1.8 },
                minWidth: { xs: 80, sm: 100 },
                textAlign: 'center',
              }}
            >
              <Typography variant="h5" sx={{ fontWeight: 800, color: '#E5232F' }}>
                {stats.bookmarksCount}
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.72rem' }}>
                Phim đã lưu
              </Typography>
            </Box>

            {/* Stat: Episodes Watched */}
            <Box
              sx={{
                bgcolor: 'rgba(255,255,255,0.04)',
                border: '1px solid #262626',
                borderRadius: 2.5,
                p: { xs: 1.2, sm: 1.8 },
                minWidth: { xs: 80, sm: 100 },
                textAlign: 'center',
              }}
            >
              <Typography variant="h5" sx={{ fontWeight: 800, color: '#fff' }}>
                {stats.episodesWatched}
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.72rem' }}>
                Tập đã xem
              </Typography>
            </Box>

            {/* Stat: Watch Hours */}
            <Box
              sx={{
                bgcolor: 'rgba(255,255,255,0.04)',
                border: '1px solid #262626',
                borderRadius: 2.5,
                p: { xs: 1.2, sm: 1.8 },
                minWidth: { xs: 80, sm: 100 },
                textAlign: 'center',
              }}
            >
              <Typography variant="h5" sx={{ fontWeight: 800, color: '#fff' }}>
                {stats.totalWatchHours}h
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.72rem' }}>
                Thời gian xem
              </Typography>
            </Box>

            {/* Stat: Avg Rating */}
            <Box
              sx={{
                bgcolor: 'rgba(255,255,255,0.04)',
                border: '1px solid #262626',
                borderRadius: 2.5,
                p: { xs: 1.2, sm: 1.8 },
                minWidth: { xs: 80, sm: 100 },
                textAlign: 'center',
              }}
            >
              <Typography variant="h5" sx={{ fontWeight: 800, color: '#ffd700' }}>
                {stats.avgRating}★
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.72rem' }}>
                Điểm đánh giá TB
              </Typography>
            </Box>
          </Stack>
        </Stack>

        {/* Tab Navigation Row */}
        <Box sx={{ borderTop: '1px solid #222', pt: 1 }}>
          <Tabs
            value={activeTab}
            onChange={(_, val) => onTabChange(val)}
            variant="scrollable"
            scrollButtons="auto"
            sx={{
              '& .MuiTabs-indicator': {
                bgcolor: '#E5232F',
                height: 3,
                borderRadius: 2,
              },
              '& .MuiTab-root': {
                color: 'rgba(255,255,255,0.7)',
                textTransform: 'none',
                fontWeight: 600,
                fontSize: { xs: '0.85rem', sm: '0.95rem' },
                minWidth: 'unset',
                px: { xs: 2, sm: 3 },
                py: 1.5,
                '&.Mui-selected': {
                  color: '#fff',
                  fontWeight: 700,
                },
              },
            }}
          >
            <Tab icon={<OverviewIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="Tổng quan" value="overview" />
            <Tab
              icon={<BookmarkIcon sx={{ fontSize: 18 }} />}
              iconPosition="start"
              label={`Phim đã lưu (${stats.bookmarksCount})`}
              value="bookmarks"
            />
            <Tab icon={<HistoryIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="Lịch sử xem" value="history" />
            <Tab icon={<SettingsIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="Cài đặt tài khoản" value="settings" />
          </Tabs>
        </Box>
      </Box>
    </Box>
  );
};
