'use client';

import React from 'react';
import {
  Box,
  Typography,
  Grid,
  Stack,
  Chip,
  Paper,
  Divider,
} from '@mui/material';
import DnsIcon from '@mui/icons-material/Dns';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CloudQueueIcon from '@mui/icons-material/CloudQueue';
import StorageIcon from '@mui/icons-material/Storage';
import SpeedIcon from '@mui/icons-material/Speed';
import HubIcon from '@mui/icons-material/Hub';
import { MicroserviceStatus } from '../../types/admin.types';

interface SystemTabProps {
  microservices: MicroserviceStatus[];
}

export function SystemTab({ microservices }: SystemTabProps) {
  return (
    <Box>
      {/* Title */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h1" sx={{ fontSize: '1.5rem', fontWeight: 800, color: '#FFFFFF', mb: 0.5 }}>
          Hạ Tầng Hệ Thống & Giám Sát Microservices
        </Typography>
        <Typography sx={{ fontSize: '0.8125rem', color: '#8C8C8C' }}>
          Theo dõi trạng thái sức khỏe (Health Check), độ trễ (Latency) và cổng kết nối của 7 vi dịch vụ.
        </Typography>
      </Box>

      {/* Cloud & Storage Infrastructure Overview */}
      <Grid container spacing={2.5} sx={{ mb: 4 }}>
        {/* CloudFront CDN */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Box
            sx={{
              p: 2.5,
              borderRadius: '12px',
              backgroundColor: '#141414',
              border: '1px solid rgba(46, 204, 113, 0.3)',
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.4)',
            }}
          >
            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 1.5 }}>
              <CloudQueueIcon sx={{ color: '#2ECC71', fontSize: 28 }} />
              <Box>
                <Typography sx={{ fontWeight: 800, fontSize: '1rem', color: '#FFFFFF' }}>
                  AWS CloudFront CDN Distribution
                </Typography>
                <Typography sx={{ fontSize: '0.75rem', color: '#8C8C8C' }}>
                  Tên miền CDN: <code>d31hqr84vlcjuz.cloudfront.net</code>
                </Typography>
              </Box>
            </Stack>
            <Divider sx={{ borderColor: '#1F1F1F', my: 1.5 }} />
            <Stack spacing={1}>
              <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                <Typography sx={{ fontSize: '0.8125rem', color: '#8C8C8C' }}>Chính sách CORS:</Typography>
                <Typography sx={{ fontSize: '0.8125rem', color: '#2ECC71', fontWeight: 700 }}>
                  Managed-CORS-With-Preflight (hls/*)
                </Typography>
              </Stack>
              <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                <Typography sx={{ fontSize: '0.8125rem', color: '#8C8C8C' }}>Bảo mật luồng phát:</Typography>
                <Typography sx={{ fontSize: '0.8125rem', color: '#FFFFFF' }}>
                  CloudFront Signed URL (RSA 2048-bit Key Pair)
                </Typography>
              </Stack>
              <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                <Typography sx={{ fontSize: '0.8125rem', color: '#8C8C8C' }}>Trạng thái phân phối:</Typography>
                <Chip label="Đang hoạt động (Enabled)" size="small" sx={{ height: 20, fontSize: '0.6875rem', backgroundColor: 'rgba(46, 204, 113, 0.15)', color: '#2ECC71' }} />
              </Stack>
            </Stack>
          </Box>
        </Grid>

        {/* AWS S3 Storage */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Box
            sx={{
              p: 2.5,
              borderRadius: '12px',
              backgroundColor: '#141414',
              border: '1px solid rgba(52, 152, 219, 0.3)',
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.4)',
            }}
          >
            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 1.5 }}>
              <StorageIcon sx={{ color: '#3498DB', fontSize: 28 }} />
              <Box>
                <Typography sx={{ fontWeight: 800, fontSize: '1rem', color: '#FFFFFF' }}>
                  Amazon S3 Video Bucket
                </Typography>
                <Typography sx={{ fontSize: '0.75rem', color: '#8C8C8C' }}>
                  Bucket Name: <code>anime-bucket-410463756024</code>
                </Typography>
              </Box>
            </Stack>
            <Divider sx={{ borderColor: '#1F1F1F', my: 1.5 }} />
            <Stack spacing={1}>
              <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                <Typography sx={{ fontSize: '0.8125rem', color: '#8C8C8C' }}>Cấu trúc lưu trữ HLS:</Typography>
                <Typography sx={{ fontSize: '0.8125rem', color: '#FFFFFF', fontFamily: 'monospace' }}>
                  hls/[mediaId]/master.m3u8 (v0, v1, v2)
                </Typography>
              </Stack>
              <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                <Typography sx={{ fontSize: '0.8125rem', color: '#8C8C8C' }}>RabbitMQ Event Queue:</Typography>
                <Typography sx={{ fontSize: '0.8125rem', color: '#2ECC71', fontWeight: 600 }}>
                  Connected (video.transcode.completed)
                </Typography>
              </Stack>
              <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                <Typography sx={{ fontSize: '0.8125rem', color: '#8C8C8C' }}>Redis Cache:</Typography>
                <Typography sx={{ fontSize: '0.8125rem', color: '#F1C40F', fontWeight: 600 }}>
                  Hit Rate: 94.2%
                </Typography>
              </Stack>
            </Stack>
          </Box>
        </Grid>
      </Grid>

      {/* 7 Microservices Health Grid */}
      <Typography sx={{ fontSize: '1.0625rem', fontWeight: 700, color: '#FFFFFF', mb: 2 }}>
        Danh Sách 7 Microservices Đang Chạy
      </Typography>

      <Grid container spacing={2}>
        {microservices.map((svc) => (
          <Grid key={svc.name} size={{ xs: 12, sm: 6, lg: 4 }}>
            <Box
              sx={{
                p: 2,
                borderRadius: '10px',
                backgroundColor: '#141414',
                border: '1px solid #2A2A2A',
                transition: 'border-color 150ms ease, transform 150ms ease',
                '&:hover': {
                  borderColor: '#4A4A4A',
                  transform: 'translateY(-2px)',
                },
              }}
            >
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                  <DnsIcon sx={{ fontSize: 18, color: '#E5232F' }} />
                  <Typography sx={{ fontWeight: 800, fontSize: '0.9375rem', color: '#FFFFFF' }}>
                    {svc.name}
                  </Typography>
                </Stack>
                <Chip
                  icon={<CheckCircleIcon sx={{ fontSize: '12px !important', color: '#2ECC71 !important' }} />}
                  label="ONLINE"
                  size="small"
                  sx={{
                    height: 20,
                    fontSize: '0.625rem',
                    fontWeight: 800,
                    backgroundColor: 'rgba(46, 204, 113, 0.12)',
                    color: '#2ECC71',
                    border: '1px solid rgba(46, 204, 113, 0.3)',
                  }}
                />
              </Stack>

              <Typography sx={{ fontSize: '0.75rem', color: '#8C8C8C', mb: 1.5, minHeight: 34 }}>
                {svc.description}
              </Typography>

              <Divider sx={{ borderColor: '#1F1F1F', mb: 1.5 }} />

              <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography sx={{ fontSize: '0.75rem', color: '#6B6B6B' }}>
                  Port: <strong style={{ color: '#FFFFFF' }}>:{svc.port}</strong>
                </Typography>
                <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
                  <SpeedIcon sx={{ fontSize: 14, color: '#2ECC71' }} />
                  <Typography sx={{ fontSize: '0.75rem', color: '#2ECC71', fontWeight: 600 }}>
                    {svc.latencyMs} ms
                  </Typography>
                </Stack>
              </Stack>
            </Box>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
