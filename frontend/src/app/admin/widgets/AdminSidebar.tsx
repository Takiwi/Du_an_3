'use client';

import React from 'react';
import {
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Divider,
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import MovieIcon from '@mui/icons-material/Movie';
import VideoLibraryIcon from '@mui/icons-material/VideoLibrary';
import CategoryIcon from '@mui/icons-material/Category';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import ShieldIcon from '@mui/icons-material/Shield';
import DnsIcon from '@mui/icons-material/Dns';
import { AdminTabType } from '../types/admin.types';

interface AdminSidebarProps {
  activeTab: AdminTabType;
  onSelectTab: (tab: AdminTabType) => void;
  animeCount: number;
  episodeCount: number;
  categoryCount: number;
  roleCount: number;
}

export function AdminSidebar({
  activeTab,
  onSelectTab,
  animeCount,
  episodeCount,
  categoryCount,
  roleCount,
}: AdminSidebarProps) {
  const menuItems = [
    {
      id: 'overview' as AdminTabType,
      label: 'Tổng quan hệ thống',
      icon: <DashboardIcon sx={{ fontSize: 20 }} />,
    },
    {
      id: 'animes' as AdminTabType,
      label: 'Quản lý Anime',
      icon: <MovieIcon sx={{ fontSize: 20 }} />,
      count: animeCount,
    },
    {
      id: 'episodes' as AdminTabType,
      label: 'Tập phim & Media S3',
      icon: <VideoLibraryIcon sx={{ fontSize: 20 }} />,
      count: episodeCount,
    },
    {
      id: 'categories' as AdminTabType,
      label: 'Thể loại (Categories)',
      icon: <CategoryIcon sx={{ fontSize: 20 }} />,
      count: categoryCount,
    },
    {
      id: 'franchises' as AdminTabType,
      label: 'Franchise (Phần phim)',
      icon: <AccountTreeIcon sx={{ fontSize: 20 }} />,
    },
    {
      id: 'rbac' as AdminTabType,
      label: 'Phân quyền RBAC',
      icon: <ShieldIcon sx={{ fontSize: 20 }} />,
      count: roleCount,
    },
    {
      id: 'system' as AdminTabType,
      label: 'API Gateway & Hạ tầng',
      icon: <DnsIcon sx={{ fontSize: 20 }} />,
    },
  ];

  return (
    <Box
      component="nav"
      sx={{
        width: { xs: '100%', md: 260 },
        flexShrink: 0,
        backgroundColor: '#0D0D0D',
        borderRight: '1px solid #1F1F1F',
        minHeight: { md: 'calc(100vh - 64px)' },
        p: 2,
      }}
    >
      <Typography
        sx={{
          fontSize: '0.6875rem',
          fontWeight: 800,
          color: '#6B6B6B',
          letterSpacing: 1.2,
          mb: 1.5,
          px: 1.5,
        }}
      >
        QUẢN TRỊ TRUNG TÂM
      </Typography>

      <List disablePadding>
        {menuItems.map((item) => {
          const isSelected = activeTab === item.id;
          return (
            <ListItem key={item.id} disablePadding sx={{ mb: 0.75 }}>
              <ListItemButton
                onClick={() => onSelectTab(item.id)}
                sx={{
                  borderRadius: '8px',
                  py: 1.25,
                  px: 1.5,
                  backgroundColor: isSelected ? 'rgba(229, 35, 47, 0.12)' : 'transparent',
                  border: isSelected ? '1px solid rgba(229, 35, 47, 0.3)' : '1px solid transparent',
                  color: isSelected ? '#FFFFFF' : '#8C8C8C',
                  transition: 'all 150ms ease',
                  '&:hover': {
                    backgroundColor: isSelected ? 'rgba(229, 35, 47, 0.18)' : '#181818',
                    color: '#FFFFFF',
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    color: isSelected ? '#E5232F' : '#8C8C8C',
                    minWidth: 34,
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Typography
                      sx={{
                        fontSize: '0.875rem',
                        fontWeight: isSelected ? 700 : 500,
                        color: isSelected ? '#FFFFFF' : '#8C8C8C',
                      }}
                    >
                      {item.label}
                    </Typography>
                  }
                />
                {item.count !== undefined && (
                  <Box
                    sx={{
                      px: 1,
                      py: 0.2,
                      borderRadius: '10px',
                      fontSize: '0.6875rem',
                      fontWeight: 700,
                      backgroundColor: isSelected ? '#E5232F' : '#1F1F1F',
                      color: '#FFFFFF',
                    }}
                  >
                    {item.count}
                  </Box>
                )}
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      <Divider sx={{ borderColor: '#1F1F1F', my: 2.5 }} />

      <Box sx={{ px: 1.5, py: 1, backgroundColor: '#141414', borderRadius: '8px', border: '1px solid #222222' }}>
        <Typography sx={{ fontSize: '0.75rem', fontWeight: 700, color: '#FFFFFF', mb: 0.5 }}>
          CloudFront Streaming
        </Typography>
        <Typography sx={{ fontSize: '0.6875rem', color: '#6B6B6B', lineHeight: 1.4 }}>
          Signed URL Auth: <strong>Active</strong><br />
          CORS Preflight: <strong>Configured</strong>
        </Typography>
      </Box>
    </Box>
  );
}
