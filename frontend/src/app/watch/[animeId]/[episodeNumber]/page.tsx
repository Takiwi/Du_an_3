'use client';

import React, { use, useCallback, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Breadcrumbs,
  Button,
  CircularProgress,
  Container,
  Grid,
  Stack,
  Typography,
} from '@mui/material';
import {
  Home as HomeIcon,
  PlayCircleOutlined as PlayIcon,
  Refresh as RefreshIcon,
  Tv as AnimeIcon,
} from '@mui/icons-material';
import Link from 'next/link';
import Navbar from '@/app/widgets/Navbar/Navbar';
import Footer from '@/app/widgets/Footer/Footer';
import { useAuth } from '@/libs/context/auth.context';
import { useAnimeControllerDetail } from '@/generated/anime/anime/anime';
import { useCategoryControllerGetCategories } from '@/generated/anime/category/category';
import { useEpisodeControllerGetEpisodeList } from '@/generated/anime/episode/episode';
import {
  useWatchHistoryControllerCreateOrUpdateHistory,
  useWatchHistoryControllerGetWatchHistory,
} from '@/generated/user/watch-history/watch-history';
import {
  formatSecondsToClock,
  mapAnimeDtoToDetail,
  mapEpisodeDtoToDetail,
} from '@/libs/utils/anime-mapper.util';
import { AnimeWatchDetail, EpisodeInfo } from './types/watch.types';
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
  const animeId = resolvedParams.animeId;
  const episodeNum = parseInt(resolvedParams.episodeNumber, 10) || 1;
  const { isAuthenticated } = useAuth();

  const [isTheaterMode, setIsTheaterMode] = useState<boolean>(false);

  const {
    data: detailRes,
    isLoading: isLoadingAnime,
    isError: isAnimeError,
  } = useAnimeControllerDetail(animeId, {
    query: { enabled: Boolean(animeId) },
  });

  const { data: categoriesRes } = useCategoryControllerGetCategories();

  const { data: episodesRes, isLoading: isLoadingEpisodes } =
    useEpisodeControllerGetEpisodeList(
      { animeId, page: 1, limit: 100 },
      { query: { enabled: Boolean(animeId) } }
    );

  const { data: historyRes } = useWatchHistoryControllerGetWatchHistory(
    { page: 1, limit: 100 },
    { query: { enabled: isAuthenticated } }
  );

  const { mutate: saveWatchHistory } =
    useWatchHistoryControllerCreateOrUpdateHistory();

  const { anime, currentEpisode, currentEpisodeId } = useMemo<{
    anime: AnimeWatchDetail | null;
    currentEpisode: EpisodeInfo | null;
    currentEpisodeId: string | undefined;
  }>(() => {
    const dto = detailRes?.data;
    if (!dto) {
      return { anime: null, currentEpisode: null, currentEpisodeId: undefined };
    }

    const categoryTitleMap = new Map<string, string>(
      (categoriesRes?.data ?? []).map((c) => [c.id, c.title])
    );

    const detail = mapAnimeDtoToDetail(dto);
    detail.categories = detail.categories.map(
      (c) => categoryTitleMap.get(c) ?? c
    );
    const rawEpisodes = (episodesRes?.data?.items ?? [])
      .map((ep) => mapEpisodeDtoToDetail(ep, animeId))
      .sort((a, b) => a.episodeNumber - b.episodeNumber);

    const mappedEpisodes: EpisodeInfo[] = rawEpisodes.map((ep) => ({
      episodeNumber: ep.episodeNumber,
      title: ep.title,
      duration: formatSecondsToClock(ep.duration),
      thumbnail: ep.thumbnailUrl,
      mediaAssetId: ep.videoMediaId || '',
    }));

    const activeEpDetail =
      rawEpisodes.find((ep) => ep.episodeNumber === episodeNum) ||
      rawEpisodes[0] ||
      null;

    const activeEpInfo =
      mappedEpisodes.find((ep) => ep.episodeNumber === episodeNum) ||
      mappedEpisodes[0] ||
      null;

    const watchDetail: AnimeWatchDetail = {
      id: detail.id,
      slug: detail.id,
      title: detail.title,
      originalTitle: detail.title,
      posterUrl: detail.posterUrl,
      bannerUrl: detail.bannerUrl,
      synopsis: detail.description,
      genres: detail.categories,
      rating: detail.rating,
      voteCount: detail.ratingCount,
      views: detail.views,
      season: detail.season,
      year: detail.year,
      status: detail.status,
      currentEpisode: activeEpInfo?.episodeNumber ?? episodeNum,
      totalEpisodes: detail.totalEpisodes ?? mappedEpisodes.length,
      episodes: mappedEpisodes,
    };

    return {
      anime: watchDetail,
      currentEpisode: activeEpInfo,
      currentEpisodeId: activeEpDetail?.id,
    };
  }, [detailRes, categoriesRes, episodesRes, animeId, episodeNum]);

  const initialProgressSeconds = useMemo(() => {
    if (!currentEpisodeId) return 0;
    const match = (historyRes?.data?.items ?? []).find(
      (item) => item.episodeId === currentEpisodeId
    );
    return match?.progressSeconds ?? 0;
  }, [historyRes, currentEpisodeId]);

  const handleProgressSave = useCallback(
    (seconds: number) => {
      if (!isAuthenticated || !currentEpisodeId || seconds < 0) return;
      saveWatchHistory({
        id: currentEpisodeId,
        data: {
          progressSeconds: seconds,
          lastWatchAt: new Date().toISOString(),
        },
      });
    },
    [isAuthenticated, currentEpisodeId, saveWatchHistory]
  );

  const mediaAssetId = currentEpisode?.mediaAssetId || '';
  const { streamData, isLoading: isLoadingStream, error, refetch } =
    useStreamPlayback(mediaAssetId);

  if (isLoadingAnime || isLoadingEpisodes) {
    return (
      <Box sx={{ minHeight: '100vh', bgcolor: '#0A0A0A', color: '#fff' }}>
        <Navbar />
        <Box
          sx={{
            minHeight: '65vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 2,
          }}
        >
          <CircularProgress size={44} sx={{ color: '#E5232F' }} />
          <Typography sx={{ color: '#B3B3B3' }}>
            Đang tải dữ liệu tập phim...
          </Typography>
        </Box>
        <Footer />
      </Box>
    );
  }

  if (isAnimeError || !anime || !currentEpisode) {
    return (
      <Box sx={{ minHeight: '100vh', bgcolor: '#0A0A0A', color: '#fff' }}>
        <Navbar />
        <Container maxWidth="md" sx={{ py: 10, textAlign: 'center' }}>
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>
            Không tìm thấy tập phim yêu cầu
          </Typography>
          <Typography sx={{ color: '#8C8C8C', mb: 4 }}>
            Bộ phim chưa có tập nào được phát hành hoặc đường dẫn không hợp lệ.
          </Typography>
          <Link href={`/anime/${animeId}`} style={{ textDecoration: 'none' }}>
            <Button variant="contained" color="error">
              Quay về trang chi tiết phim
            </Button>
          </Link>
        </Container>
        <Footer />
      </Box>
    );
  }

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
            <Link
              href="/"
              style={{
                color: 'inherit',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <HomeIcon sx={{ fontSize: 16 }} /> Trang chủ
            </Link>
            <Link
              href={`/anime/${anime.id}`}
              style={{
                color: 'inherit',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <AnimeIcon sx={{ fontSize: 16 }} /> {anime.title}
            </Link>
            <Typography
              sx={{
                color: '#E5232F',
                fontWeight: 600,
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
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
        {mediaAssetId && isLoadingStream && (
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
              mb: 3,
            }}
          >
            <CircularProgress size={48} sx={{ color: '#E5232F' }} />
            <Typography
              variant="body1"
              sx={{ color: 'rgba(255,255,255,0.8)', fontWeight: 600 }}
            >
              Đang xác thực chữ ký CloudFront & kết nối luồng phát HLS...
            </Typography>
          </Box>
        )}

        {/* Missing Video or Stream Error State */}
        {!mediaAssetId && (
          <Alert
            severity="warning"
            sx={{
              mb: 3,
              bgcolor: '#221a10',
              color: '#ffcc80',
              border: '1px solid #ed6c02',
            }}
          >
            Tập phim này chưa có video sẵn sàng để phát (đang ở trạng thái xử lý hoặc nháp).
          </Alert>
        )}

        {mediaAssetId && error && !isLoadingStream && (
          <Box sx={{ my: 3 }}>
            <Alert
              severity="error"
              action={
                <Button
                  color="inherit"
                  size="small"
                  startIcon={<RefreshIcon />}
                  onClick={refetch}
                >
                  Thử lại
                </Button>
              }
              sx={{
                bgcolor: '#2a1215',
                color: '#ff8a80',
                border: '1px solid #d32f2f',
              }}
            >
              Lỗi tải luồng phát: {error}
            </Alert>
          </Box>
        )}

        {/* Video Player & Page Grid */}
        <Box>
          {isTheaterMode && streamData && !isLoadingStream ? (
            <Box sx={{ mb: 4 }}>
              <VideoPlayer
                mediaAssetId={mediaAssetId}
                manifestUrl={streamData.manifestUrl}
                signedParams={streamData.signedParams}
                title={anime.title}
                episodeTitle={currentEpisode.title}
                isTheaterMode={isTheaterMode}
                onToggleTheaterMode={() => setIsTheaterMode(false)}
                initialProgressSeconds={initialProgressSeconds}
                onProgressSave={handleProgressSave}
              />

              <Box sx={{ mt: 3 }}>
                <Grid container spacing={3}>
                  <Grid size={{ xs: 12, lg: 8 }}>
                    <Stack spacing={3}>
                      <WatchInfo anime={anime} currentEpisode={currentEpisode} />
                      <WatchComments episodeId={currentEpisodeId} />
                    </Stack>
                  </Grid>
                  <Grid size={{ xs: 12, lg: 4 }}>
                    <EpisodeSelector
                      animeSlug={anime.id}
                      episodes={anime.episodes}
                      currentEpisodeNumber={currentEpisode.episodeNumber}
                    />
                  </Grid>
                </Grid>
              </Box>
            </Box>
          ) : (
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, lg: 8.5 }}>
                <Stack spacing={3}>
                  {streamData && !isLoadingStream && (
                    <VideoPlayer
                      mediaAssetId={mediaAssetId}
                      manifestUrl={streamData.manifestUrl}
                      signedParams={streamData.signedParams}
                      title={anime.title}
                      episodeTitle={currentEpisode.title}
                      isTheaterMode={isTheaterMode}
                      onToggleTheaterMode={() => setIsTheaterMode(true)}
                      initialProgressSeconds={initialProgressSeconds}
                      onProgressSave={handleProgressSave}
                    />
                  )}
                  <WatchInfo anime={anime} currentEpisode={currentEpisode} />
                  <WatchComments episodeId={currentEpisodeId} />
                </Stack>
              </Grid>

              <Grid size={{ xs: 12, lg: 3.5 }}>
                <Box sx={{ position: { lg: 'sticky' }, top: { lg: 24 } }}>
                  <EpisodeSelector
                    animeSlug={anime.id}
                    episodes={anime.episodes}
                    currentEpisodeNumber={currentEpisode.episodeNumber}
                  />
                </Box>
              </Grid>
            </Grid>
          )}
        </Box>
      </Container>

      <Footer />
    </Box>
  );
}
