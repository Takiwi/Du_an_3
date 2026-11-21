'use client';

import React, { use, useState } from 'react';
import {
  Box,
  Container,
  Grid,
  Typography,
  CircularProgress,
  Breadcrumbs,
  Stack,
  Alert,
  Button,
} from '@mui/material';
import {
  Home as HomeIcon,
  Tv as AnimeIcon,
  PlayCircleOutlined as PlayIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import Link from 'next/link';
import Navbar from '@/app/widgets/Navbar/Navbar';
import Footer from '@/app/widgets/Footer/Footer';
import { MOCK_WATCH_ANIME, REAL_VIDEO_ASSET_ID } from './data/episodes.mock';
import { useStreamPlayback } from './hooks/useStreamPlayback';
import { VideoPlayer } from './widgets/VideoPlayer/VideoPlayer';
import { EpisodeSelector } from './widgets/EpisodeSelector/EpisodeSelector';
import { WatchInfo } from './widgets/WatchInfo/WatchInfo';
import { WatchComments } from './widgets/WatchComments/WatchComments';

interface WatchPageProps {
  params: Promise<{
    animeId: string;
    episodeNumber: string;
  }>;
}

export default function WatchPage({ params }: WatchPageProps) {
  const resolvedParams = use(params);
  const animeSlug = resolvedParams.animeId || 'my-dress-up-darling-s2';
  const episodeNum = parseInt(resolvedParams.episodeNumber, 10) || 1;

  const [isTheaterMode, setIsTheaterMode] = useState<boolean>(false);

  // Retrieve anime details from mock data
  const anime =
    MOCK_WATCH_ANIME[animeSlug] ||
    MOCK_WATCH_ANIME['my-dress-up-darling-s2'];

  const currentEpisode =
    anime.episodes.find((ep) => ep.episodeNumber === episodeNum) ||
    anime.episodes[0];

  // Fetch real signed stream URL via s3.service createStreamUrl logic
  const { streamData, isLoading, error, refetch } = useStreamPlayback(
    currentEpisode.mediaAssetId || REAL_VIDEO_ASSET_ID
  );

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#0A0A0A', color: '#fff' }}>
      <Navbar />

      {/* Breadcrumb Navigation */}
      <Box sx={{ bgcolor: '#0F0F0F', borderBottom: '1px solid #1E1E1E', py: 1.5 }}>
        <Container maxWidth={isTheaterMode ? false : 'xl'} sx={{ px: { xs: 2, md: 4 } }}>
          <Breadcrumbs
            separator="›"
            sx={{
              color: 'rgba(255,255,255,0.6)',
              fontSize: '0.85rem',
              '& .MuiBreadcrumbs-separator': { color: '#444' },
            }}
          >
            <Link href="/" style={{ color: 'inherit', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
              <HomeIcon sx={{ fontSize: 16 }} /> Trang chủ
            </Link>
            <Link href={`/anime/${anime.slug}`} style={{ color: 'inherit', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
              <AnimeIcon sx={{ fontSize: 16 }} /> {anime.title}
            </Link>
            <Typography sx={{ color: '#E5232F', fontWeight: 600, fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 4 }}>
              <PlayIcon sx={{ fontSize: 16 }} /> Tập {currentEpisode.episodeNumber}
            </Typography>
          </Breadcrumbs>
        </Container>
      </Box>

      {/* Main Stream Content */}
      <Container
        maxWidth={isTheaterMode ? false : 'xl'}
        sx={{
          py: { xs: 2, md: 4 },
          px: { xs: 1.5, md: isTheaterMode ? 2 : 4 },
          transition: '0.3s max-width',
        }}
      >
        {/* Stream Loading State */}
        {isLoading && (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: 450,
              gap: 2,
              bgcolor: '#141414',
              borderRadius: 3,
              border: '1px solid #222',
            }}
          >
            <CircularProgress size={48} sx={{ color: '#E5232F' }} />
            <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.8)', fontWeight: 600 }}>
              Đang xác thực chữ ký CloudFront & kết nối luồng phát HLS...
            </Typography>
          </Box>
        )}

        {/* Stream Error State */}
        {error && !isLoading && (
          <Box sx={{ my: 3 }}>
            <Alert
              severity="error"
              action={
                <Button color="inherit" size="small" startIcon={<RefreshIcon />} onClick={refetch}>
                  Thử lại
                </Button>
              }
              sx={{ bgcolor: '#2a1215', color: '#ff8a80', border: '1px solid #d32f2f' }}
            >
              Lỗi tải luồng phát: {error}
            </Alert>
          </Box>
        )}

        {/* Video Player & Page Grid */}
        {streamData && !isLoading && (
          <Box>
            {isTheaterMode ? (
              // Theater Mode: Player occupies full width
              <Box sx={{ mb: 4 }}>
                <VideoPlayer
                  mediaAssetId={currentEpisode.mediaAssetId}
                  manifestUrl={streamData.manifestUrl}
                  signedParams={streamData.signedParams}
                  title={anime.title}
                  episodeTitle={currentEpisode.title}
                  isTheaterMode={isTheaterMode}
                  onToggleTheaterMode={() => setIsTheaterMode(false)}
                />

                <Box sx={{ mt: 3 }}>
                  <Grid container spacing={3}>
                    <Grid size={{ xs: 12, lg: 8 }}>
                      <Stack spacing={3}>
                        <WatchInfo anime={anime} currentEpisode={currentEpisode} />
                        <WatchComments />
                      </Stack>
                    </Grid>
                    <Grid size={{ xs: 12, lg: 4 }}>
                      <EpisodeSelector
                        animeSlug={anime.slug}
                        episodes={anime.episodes}
                        currentEpisodeNumber={currentEpisode.episodeNumber}
                      />
                    </Grid>
                  </Grid>
                </Box>
              </Box>
            ) : (
              // Normal Mode: 2-column layout (Left: Player + Info + Comments, Right: Episodes)
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, lg: 8.5 }}>
                  <Stack spacing={3}>
                    <VideoPlayer
                      mediaAssetId={currentEpisode.mediaAssetId}
                      manifestUrl={streamData.manifestUrl}
                      signedParams={streamData.signedParams}
                      title={anime.title}
                      episodeTitle={currentEpisode.title}
                      isTheaterMode={isTheaterMode}
                      onToggleTheaterMode={() => setIsTheaterMode(true)}
                    />
                    <WatchInfo anime={anime} currentEpisode={currentEpisode} />
                    <WatchComments />
                  </Stack>
                </Grid>

                <Grid size={{ xs: 12, lg: 3.5 }}>
                  <Box sx={{ position: { lg: 'sticky' }, top: { lg: 24 } }}>
                    <EpisodeSelector
                      animeSlug={anime.slug}
                      episodes={anime.episodes}
                      currentEpisodeNumber={currentEpisode.episodeNumber}
                    />
                  </Box>
                </Grid>
              </Grid>
            )}
          </Box>
        )}
      </Container>

      <Footer />
    </Box>
  );
}
