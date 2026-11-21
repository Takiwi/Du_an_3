'use client';

import React from 'react';
import Link from 'next/link';
import {
  Box,
  Stack,
  Typography,
  IconButton,
  Avatar,
  Chip,
  Button as MuiButton,
} from '@mui/material';
import HomeIcon from '@mui/icons-material/Home';
import ShieldIcon from '@mui/icons-material/Shield';
import MenuIcon from '@mui/icons-material/Menu';
import { Logo } from '@/components/ui';
import { useAuth } from '@/libs/context/auth.context';

interface AdminHeaderProps {
  onToggleMobileSidebar: () => void;
}

export function AdminHeader({ onToggleMobileSidebar }: AdminHeaderProps) {
  const { user } = useAuth();

  return (
    <Box
      component="header"
      sx={{
        height: 64,
        px: { xs: 2, md: 3 },
        backgroundColor: '#0A0A0A',
        borderBottom: '1px solid #222222',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 1100,
      }}
    >
      <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
        <IconButton
          onClick={onToggleMobileSidebar}
          sx={{ display: { xs: 'flex', md: 'none' }, color: '#B3B3B3' }}
        >
          <MenuIcon />
        </IconButton>

        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          <Logo size="medium" />
          <Chip
            icon={<ShieldIcon sx={{ fontSize: '14px !important', color: '#E5232F !important' }} />}
            label="ADMIN CONSOLE"
            size="small"
            sx={{
              height: 24,
              backgroundColor: 'rgba(229, 35, 47, 0.12)',
              color: '#E5232F',
              border: '1px solid rgba(229, 35, 47, 0.3)',
              fontWeight: 800,
              fontSize: '0.6875rem',
              letterSpacing: 0.5,
            }}
          />
        </Stack>
      </Stack>

      <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
        <Link href="/" style={{ textDecoration: 'none' }}>
          <MuiButton
            size="small"
            startIcon={<HomeIcon sx={{ fontSize: 18 }} />}
            sx={{
              height: 36,
              px: 2,
              borderRadius: '6px',
              backgroundColor: '#181818',
              color: '#CCCCCC',
              border: '1px solid #2A2A2A',
              fontSize: '0.8125rem',
              fontWeight: 600,
              '&:hover': {
                backgroundColor: '#242424',
                color: '#FFFFFF',
                borderColor: '#4A4A4A',
              },
            }}
          >
            Về Trang Chủ
          </MuiButton>
        </Link>

        {/* Admin profile */}
        <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
          <Avatar
            src={user?.avatarUrl || '/Marin_Kitagawa.jpg'}
            sx={{ width: 34, height: 34, border: '1px solid #E5232F' }}
          >
            {user?.username?.charAt(0) || 'A'}
          </Avatar>
          <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
            <Typography sx={{ fontWeight: 700, fontSize: '0.8125rem', color: '#FFFFFF' }}>
              {user?.username || 'TanHoangAdmin'}
            </Typography>
            <Typography sx={{ fontSize: '0.6875rem', color: '#E5232F', fontWeight: 600 }}>
              Super Administrator
            </Typography>
          </Box>
        </Stack>
      </Stack>
    </Box>
  );
}
