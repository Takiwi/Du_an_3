'use client';

import React from 'react';
import Link from 'next/link';
import {
  Box,
  Container,
  Grid,
  Stack,
  Typography,
  IconButton,
  Divider,
  Tooltip,
} from '@mui/material';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import GitHubIcon from '@mui/icons-material/GitHub';
import FacebookIcon from '@mui/icons-material/Facebook';
import TelegramIcon from '@mui/icons-material/Telegram';
import SportsEsportsIcon from '@mui/icons-material/SportsEsports'; // Discord-like
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import { Logo } from '@/components/ui';

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navLinks = [
    { label: 'Trang chủ', href: '/' },
    { label: 'Bảng xếp hạng (Top)', href: '/top' },
    { label: 'Thể loại anime', href: '/genres' },
    { label: 'Anime theo mùa', href: '/seasons' },
    { label: 'Dạng & Định dạng', href: '/types' },
    { label: 'Tìm kiếm nâng cao', href: '/search' },
  ];

  const genreLinks = [
    { label: 'Lãng mạn (Romance)', href: '/genres' },
    { label: 'Hành động (Action)', href: '/genres' },
    { label: 'Phiêu lưu & Kỳ ảo (Fantasy)', href: '/genres' },
    { label: 'Hài hước (Comedy)', href: '/genres' },
    { label: 'Xuyên không (Isekai)', href: '/genres' },
    { label: 'Thiếu niên (Shounen)', href: '/genres' },
  ];

  const userLinks = [
    { label: 'Hồ sơ người dùng', href: '/profile' },
    { label: 'Danh sách theo dõi', href: '/profile?tab=bookmarks' },
    { label: 'Lịch sử xem phim', href: '/profile?tab=history' },
    { label: 'Cài đặt tài khoản', href: '/profile?tab=settings' },
    { label: 'Đăng nhập / Đăng ký', href: '/login' },
  ];

  const policyLinks = [
    { label: 'Điều khoản sử dụng', href: '#' },
    { label: 'Chính sách bảo mật', href: '#' },
    { label: 'Chính sách bản quyền & DMCA', href: '#' },
    { label: 'Liên hệ hợp tác & Hỗ trợ', href: '#' },
    { label: 'Báo cáo lỗi phát video', href: '#' },
  ];

  return (
    <Box
      component="footer"
      sx={{
        mt: 10,
        backgroundColor: '#0D0D0D',
        borderTop: '1px solid #222222',
        position: 'relative',
        color: '#FFFFFF',
        pt: { xs: 6, md: 8 },
        pb: 4,
      }}
    >
      <Container maxWidth="xl" sx={{ px: { xs: 2.5, md: 4 } }}>
        <Grid container spacing={{ xs: 4, md: 5 }}>
          {/* Cột 1: Thông tin thương hiệu & Giới thiệu */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Box sx={{ mb: 2 }}>
              <Logo size="large" />
            </Box>

            <Typography
              sx={{
                color: '#8C8C8C',
                fontSize: '0.875rem',
                lineHeight: 1.6,
                mb: 2.5,
                maxWidth: 380,
              }}
            >
              AnimeWaifu — Nền tảng xem phim anime trực tuyến tốc độ cao, hỗ trợ phát trực tiếp HLS thích ứng đa độ phân giải (1080p, 720p, 480p), phụ đề chuẩn xác và giao diện tối ưu trên mọi thiết bị.
            </Typography>

            {/* Trạng thái CDN & Server */}
            <Stack
              direction="row"
              spacing={1}
              sx={{
                alignItems: 'center',
                display: 'inline-flex',
                px: 1.5,
                py: 0.5,
                borderRadius: '20px',
                backgroundColor: 'rgba(46, 204, 113, 0.1)',
                border: '1px solid rgba(46, 204, 113, 0.25)',
                mb: 3,
              }}
            >
              <FiberManualRecordIcon sx={{ color: '#2ECC71', fontSize: 10 }} />
              <Typography sx={{ color: '#2ECC71', fontSize: '0.75rem', fontWeight: 600 }}>
                Hệ thống CDN CloudFront: Hoạt động ổn định
              </Typography>
            </Stack>

            {/* Mạng xã hội & Cộng đồng */}
            <Typography sx={{ fontSize: '0.8125rem', color: '#B3B3B3', fontWeight: 600, mb: 1 }}>
              KẾT NỐI VỚI CỘNG ĐỒNG:
            </Typography>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
              <Tooltip title="Tham gia Discord">
                <IconButton
                  aria-label="Discord"
                  sx={{
                    color: '#B3B3B3',
                    backgroundColor: '#181818',
                    border: '1px solid #2A2A2A',
                    '&:hover': { color: '#5865F2', backgroundColor: '#222222' },
                  }}
                >
                  <SportsEsportsIcon fontSize="small" />
                </IconButton>
              </Tooltip>

              <Tooltip title="Nhóm Telegram">
                <IconButton
                  aria-label="Telegram"
                  sx={{
                    color: '#B3B3B3',
                    backgroundColor: '#181818',
                    border: '1px solid #2A2A2A',
                    '&:hover': { color: '#229ED9', backgroundColor: '#222222' },
                  }}
                >
                  <TelegramIcon fontSize="small" />
                </IconButton>
              </Tooltip>

              <Tooltip title="Trang Facebook">
                <IconButton
                  aria-label="Facebook"
                  sx={{
                    color: '#B3B3B3',
                    backgroundColor: '#181818',
                    border: '1px solid #2A2A2A',
                    '&:hover': { color: '#1877F2', backgroundColor: '#222222' },
                  }}
                >
                  <FacebookIcon fontSize="small" />
                </IconButton>
              </Tooltip>

              <Tooltip title="Mã nguồn GitHub">
                <IconButton
                  aria-label="GitHub"
                  sx={{
                    color: '#B3B3B3',
                    backgroundColor: '#181818',
                    border: '1px solid #2A2A2A',
                    '&:hover': { color: '#FFFFFF', backgroundColor: '#222222' },
                  }}
                >
                  <GitHubIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Stack>
          </Grid>

          {/* Cột 2: Khám Phá */}
          <Grid size={{ xs: 6, sm: 3, md: 2 }}>
            <Typography
              variant="h3"
              sx={{
                fontSize: '0.9375rem',
                fontWeight: 700,
                color: '#FFFFFF',
                mb: 2,
                position: 'relative',
                display: 'inline-block',
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  bottom: -6,
                  left: 0,
                  width: 24,
                  height: 2,
                  backgroundColor: '#E5232F',
                  borderRadius: '2px',
                },
              }}
            >
              KHÁM PHÁ
            </Typography>
            <Stack spacing={1.25} sx={{ mt: 2 }}>
              {navLinks.map((link) => (
                <Typography
                  key={link.label}
                  component={Link}
                  href={link.href}
                  sx={{
                    fontSize: '0.8125rem',
                    color: '#8C8C8C',
                    textDecoration: 'none',
                    transition: 'color 150ms ease, transform 150ms ease',
                    display: 'inline-block',
                    '&:hover': {
                      color: '#E5232F',
                      transform: 'translateX(4px)',
                    },
                  }}
                >
                  {link.label}
                </Typography>
              ))}
            </Stack>
          </Grid>

          {/* Cột 3: Thể Loại */}
          <Grid size={{ xs: 6, sm: 3, md: 2 }}>
            <Typography
              variant="h3"
              sx={{
                fontSize: '0.9375rem',
                fontWeight: 700,
                color: '#FFFFFF',
                mb: 2,
                position: 'relative',
                display: 'inline-block',
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  bottom: -6,
                  left: 0,
                  width: 24,
                  height: 2,
                  backgroundColor: '#E5232F',
                  borderRadius: '2px',
                },
              }}
            >
              THỂ LOẠI
            </Typography>
            <Stack spacing={1.25} sx={{ mt: 2 }}>
              {genreLinks.map((link) => (
                <Typography
                  key={link.label}
                  component={Link}
                  href={link.href}
                  sx={{
                    fontSize: '0.8125rem',
                    color: '#8C8C8C',
                    textDecoration: 'none',
                    transition: 'color 150ms ease, transform 150ms ease',
                    display: 'inline-block',
                    '&:hover': {
                      color: '#E5232F',
                      transform: 'translateX(4px)',
                    },
                  }}
                >
                  {link.label}
                </Typography>
              ))}
            </Stack>
          </Grid>

          {/* Cột 4: Tài Khoản */}
          <Grid size={{ xs: 6, sm: 3, md: 2 }}>
            <Typography
              variant="h3"
              sx={{
                fontSize: '0.9375rem',
                fontWeight: 700,
                color: '#FFFFFF',
                mb: 2,
                position: 'relative',
                display: 'inline-block',
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  bottom: -6,
                  left: 0,
                  width: 24,
                  height: 2,
                  backgroundColor: '#E5232F',
                  borderRadius: '2px',
                },
              }}
            >
              TÀI KHOẢN
            </Typography>
            <Stack spacing={1.25} sx={{ mt: 2 }}>
              {userLinks.map((link) => (
                <Typography
                  key={link.label}
                  component={Link}
                  href={link.href}
                  sx={{
                    fontSize: '0.8125rem',
                    color: '#8C8C8C',
                    textDecoration: 'none',
                    transition: 'color 150ms ease, transform 150ms ease',
                    display: 'inline-block',
                    '&:hover': {
                      color: '#E5232F',
                      transform: 'translateX(4px)',
                    },
                  }}
                >
                  {link.label}
                </Typography>
              ))}
            </Stack>
          </Grid>

          {/* Cột 5: Quy Định & Pháp Lý */}
          <Grid size={{ xs: 6, sm: 3, md: 2 }}>
            <Typography
              variant="h3"
              sx={{
                fontSize: '0.9375rem',
                fontWeight: 700,
                color: '#FFFFFF',
                mb: 2,
                position: 'relative',
                display: 'inline-block',
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  bottom: -6,
                  left: 0,
                  width: 24,
                  height: 2,
                  backgroundColor: '#E5232F',
                  borderRadius: '2px',
                },
              }}
            >
              ĐIỀU KHOẢN
            </Typography>
            <Stack spacing={1.25} sx={{ mt: 2 }}>
              {policyLinks.map((link) => (
                <Typography
                  key={link.label}
                  component="a"
                  href={link.href}
                  sx={{
                    fontSize: '0.8125rem',
                    color: '#8C8C8C',
                    textDecoration: 'none',
                    transition: 'color 150ms ease, transform 150ms ease',
                    display: 'inline-block',
                    '&:hover': {
                      color: '#E5232F',
                      transform: 'translateX(4px)',
                    },
                  }}
                >
                  {link.label}
                </Typography>
              ))}
            </Stack>
          </Grid>
        </Grid>

        <Divider sx={{ borderColor: '#1F1F1F', my: 4 }} />

        {/* DMCA & Tuyên bố trách nhiệm */}
        <Typography
          sx={{
            fontSize: '0.75rem',
            color: '#666666',
            lineHeight: 1.6,
            mb: 3,
            textAlign: { xs: 'left', md: 'justify' },
          }}
        >
          <strong>Tuyên bố miễn trừ trách nhiệm (DMCA Disclaimer):</strong> AnimeWaifu là nền tảng chia sẻ và lưu trữ thông tin anime phục vụ mục đích nghiên cứu học tập và giải trí phi thương mại. Chúng tôi không trực tiếp lưu trữ các video vi phạm bản quyền trên máy chủ của mình; toàn bộ tài nguyên video được liên kết và truyền phát thông qua giao thức CDN có ủy quyền. Nếu bạn là chủ sở hữu bản quyền hợp pháp và muốn yêu cầu gỡ bỏ bất kỳ nội dung nào, vui lòng liên hệ trực tiếp với ban quản trị để được hỗ trợ xử lý trong vòng 24 giờ.
        </Typography>

        {/* Dòng bản quyền dưới cùng + nút Lên đầu trang */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          sx={{
            alignItems: { xs: 'flex-start', sm: 'center' },
            justifyContent: 'space-between',
            pt: 2,
            borderTop: '1px solid #181818',
          }}
        >
          <Typography sx={{ fontSize: '0.8125rem', color: '#8C8C8C' }}>
            © {new Date().getFullYear()} <strong>AnimeWaifu</strong>. All rights reserved. Bản quyền giao diện và mã nguồn thuộc về AnimeWaifu Team.
          </Typography>

          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <Typography sx={{ fontSize: '0.75rem', color: '#666666' }}>
              Made with ❤️ for Anime Fans
            </Typography>
            <Tooltip title="Cuộn lên đầu trang">
              <IconButton
                size="small"
                onClick={scrollToTop}
                sx={{
                  backgroundColor: '#181818',
                  color: '#8C8C8C',
                  border: '1px solid #2A2A2A',
                  '&:hover': { backgroundColor: '#E5232F', color: '#FFFFFF' },
                }}
              >
                <KeyboardArrowUpIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Stack>
        </Stack>
      </Container>
    </Box>
  );
}
