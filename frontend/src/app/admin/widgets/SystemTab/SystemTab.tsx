'use client';

import React from 'react';
import {
  Box,
  Button as MuiButton,
  Chip,
  Divider,
  Grid,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import DnsIcon from '@mui/icons-material/Dns';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import RefreshIcon from '@mui/icons-material/Refresh';
import SpeedIcon from '@mui/icons-material/Speed';
import { GatewayHealthInfo } from '../../types/admin.types';

interface SystemTabProps {
  gatewayHealth: GatewayHealthInfo | null;
  isCheckingHealth: boolean;
  onRefreshHealth: () => void;
}

const ARCHITECTURE_SERVICES = [
  { name: 'api-gateway', port: 3007, role: 'Single Entry Point, JWT Guard, Rate Limiting & Proxy' },
  { name: 'auth-service', port: 3001, role: 'Xác thực JWT RS256, JWKS, RBAC Roles & Permissions' },
  { name: 'anime-service', port: 3002, role: 'Quản lý Anime, Tập phim, Thể loại, Franchise & Rating' },
  { name: 'user-service', port: 3003, role: 'Hồ sơ người dùng, Bookmark, Watch History & Comment' },
  { name: 'search-service', port: 3004, role: 'Tìm kiếm & lọc Anime qua Elasticsearch' },
  { name: 'media-service', port: 3005, role: 'Cấp S3 Presigned POST URL, xử lý ảnh & metadata' },
  { name: 'stream-service', port: 3006, role: 'Transcode HLS (FFmpeg) & ký URL CloudFront' },
];

export function SystemTab({
  gatewayHealth,
  isCheckingHealth,
  onRefreshHealth,
}: SystemTabProps) {
  return (
    <Box>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ alignItems: { xs: 'flex-start', sm: 'center' }, justifyContent: 'space-between', mb: 3 }}
      >
        <Box>
          <Typography variant="h1" sx={{ fontSize: '1.5rem', fontWeight: 800, color: '#FFFFFF', mb: 0.5 }}>
            Hạ Tầng Hệ Thống & Kiểm Tra Kết Nối API Gateway
          </Typography>
          <Typography sx={{ fontSize: '0.8125rem', color: '#8C8C8C' }}>
            Kiểm tra trực tiếp endpoint `/api/v1/health`, `/api/v1/health/ready` và `/api/v1/version`.
          </Typography>
        </Box>

        <MuiButton
          variant="outlined"
          startIcon={<RefreshIcon />}
          disabled={isCheckingHealth}
          onClick={onRefreshHealth}
          sx={{ color: '#FFFFFF', borderColor: '#3A3A3A' }}
        >
          {isCheckingHealth ? 'Đang kiểm tra...' : 'Kiểm tra lại'}
        </MuiButton>
      </Stack>

      {/* Live API Gateway Health Card */}
      <Paper
        sx={{
          p: 3,
          mb: 4,
          backgroundColor: '#141414',
          border: `1px solid ${gatewayHealth?.isReachable ? 'rgba(46, 204, 113, 0.35)' : 'rgba(229, 35, 47, 0.35)'}`,
          borderRadius: '12px',
        }}
      >
        <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <DnsIcon sx={{ color: gatewayHealth?.isReachable ? '#2ECC71' : '#E5232F', fontSize: 28 }} />
            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: '1.0625rem', color: '#FFFFFF' }}>
                API Gateway Live Probe (`{process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3007'}`)
              </Typography>
              <Typography sx={{ fontSize: '0.75rem', color: '#8C8C8C' }}>
                Cập nhật lúc: {gatewayHealth?.checkedAt || 'Chưa kiểm tra'}
              </Typography>
            </Box>
          </Stack>

          <Chip
            icon={
              gatewayHealth?.isReachable ? (
                <CheckCircleIcon sx={{ fontSize: '14px !important', color: '#2ECC71 !important' }} />
              ) : (
                <ErrorIcon sx={{ fontSize: '14px !important', color: '#E5232F !important' }} />
              )
            }
            label={gatewayHealth?.isReachable ? 'ONLINE' : 'OFFLINE'}
            size="small"
            sx={{
              fontWeight: 800,
              bgcolor: gatewayHealth?.isReachable ? 'rgba(46,204,113,0.12)' : 'rgba(229,35,47,0.12)',
              color: gatewayHealth?.isReachable ? '#2ECC71' : '#E5232F',
            }}
          />
        </Stack>

        <Divider sx={{ borderColor: '#1F1F1F', my: 2 }} />

        <Grid container spacing={2}>
          <Grid size={{ xs: 6, md: 3 }}>
            <Typography sx={{ fontSize: '0.75rem', color: '#8C8C8C' }}>Health Status</Typography>
            <Typography sx={{ fontWeight: 700, color: '#FFFFFF' }}>
              {gatewayHealth?.status || '—'}
            </Typography>
          </Grid>
          <Grid size={{ xs: 6, md: 3 }}>
            <Typography sx={{ fontSize: '0.75rem', color: '#8C8C8C' }}>Readiness</Typography>
            <Typography sx={{ fontWeight: 700, color: '#FFFFFF' }}>
              {gatewayHealth?.readyStatus || '—'}
            </Typography>
          </Grid>
          <Grid size={{ xs: 6, md: 3 }}>
            <Typography sx={{ fontSize: '0.75rem', color: '#8C8C8C' }}>App Version</Typography>
            <Typography sx={{ fontWeight: 700, color: '#FFFFFF' }}>
              {gatewayHealth?.version || '—'}
            </Typography>
          </Grid>
          <Grid size={{ xs: 6, md: 3 }}>
            <Typography sx={{ fontSize: '0.75rem', color: '#8C8C8C' }}>Round-trip Latency</Typography>
            <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
              <SpeedIcon sx={{ fontSize: 16, color: '#2ECC71' }} />
              <Typography sx={{ fontWeight: 700, color: '#2ECC71' }}>
                {gatewayHealth ? `${gatewayHealth.latencyMs} ms` : '—'}
              </Typography>
            </Stack>
          </Grid>
        </Grid>
      </Paper>

      {/* Architecture Services Directory */}
      <Typography sx={{ fontSize: '1.0625rem', fontWeight: 700, color: '#FFFFFF', mb: 2 }}>
        Danh Sách 7 Microservices Backend
      </Typography>
      <Grid container spacing={2}>
        {ARCHITECTURE_SERVICES.map((svc) => (
          <Grid key={svc.name} size={{ xs: 12, sm: 6, lg: 4 }}>
            <Box
              sx={{
                p: 2,
                borderRadius: '10px',
                backgroundColor: '#141414',
                border: '1px solid #2A2A2A',
              }}
            >
              <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography sx={{ fontWeight: 800, color: '#FFFFFF' }}>{svc.name}</Typography>
                <Chip
                  label={`:${svc.port}`}
                  size="small"
                  sx={{ bgcolor: '#1F1F1F', color: '#E5232F', fontFamily: 'monospace', fontWeight: 700 }}
                />
              </Stack>
              <Typography sx={{ fontSize: '0.8125rem', color: '#8C8C8C' }}>
                {svc.role}
              </Typography>
            </Box>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
