"use client";

import React, { useMemo } from "react";
import { Box, Container, Grid, Skeleton, Stack } from "@mui/material";

import Navbar from "./widgets/Navbar/Navbar";
import HeroBanner from "./widgets/HeroBanner/HeroBanner";
import HomeSearchBar from "./widgets/HomeSearchBar/HomeSearchBar";
import ContinueWatching from "./widgets/ContinueWatching/ContinueWatching";
import NewUpdatedCarousel from "./widgets/NewUpdatedCarousel/NewUpdatedCarousel";
import FavoriteAnimeGrid from "./widgets/FavoriteAnimeGrid/FavoriteAnimeGrid";
import AnimeRanking from "./widgets/AnimeRanking/AnimeRanking";
import Footer from "./widgets/Footer/Footer";

import { useAuth } from "@/libs/context/auth.context";
import { useAnimeControllerAnimeList } from "@/generated/anime/anime/anime";
import { useRatingControllerGetRank } from "@/generated/anime/rating/rating";
import { useWatchHistoryControllerGetWatchHistory } from "@/generated/user/watch-history/watch-history";
import {
  mapAnimeDtoToCard,
  mapAnimeDtoToRankItem,
  mapWatchHistoryToContinueWatching,
} from "@/libs/utils/anime-mapper.util";

export default function HomePage() {
  const { isAuthenticated } = useAuth();

  const { data: latestRes, isLoading: isLoadingLatest } =
    useAnimeControllerAnimeList({
      page: 1,
      limit: 10,
      sort: "latest",
    });

  const { data: popularRes, isLoading: isLoadingPopular } =
    useAnimeControllerAnimeList({
      page: 1,
      limit: 12,
      sort: "popular",
    });

  const { data: rankRes, isLoading: isLoadingRank } =
    useRatingControllerGetRank({
      page: 1,
      limit: 10,
    });

  const { data: historyRes } = useWatchHistoryControllerGetWatchHistory(
    { page: 1, limit: 10 },
    { query: { enabled: isAuthenticated } }
  );

  const carouselItems = useMemo(
    () => (latestRes?.data?.items ?? []).map(mapAnimeDtoToCard),
    [latestRes]
  );

  const favoriteItems = useMemo(
    () => (popularRes?.data?.items ?? []).map(mapAnimeDtoToCard),
    [popularRes]
  );

  const rankItems = useMemo(
    () => (rankRes?.data?.items ?? []).map(mapAnimeDtoToRankItem),
    [rankRes]
  );

  const continueWatchingItems = useMemo(
    () =>
      (historyRes?.data?.items ?? []).map(mapWatchHistoryToContinueWatching),
    [historyRes]
  );

  return (
    <Box sx={{ minHeight: "100vh", backgroundColor: "#000000", color: "#FFFFFF" }}>
      {/* 1. Header / Navbar */}
      <Navbar />

      {/* 2. Hero Banner */}
      <HeroBanner />

      {/* 3. Main Content Container */}
      <Container maxWidth="xl" component="main" sx={{ mt: 5, px: { xs: 2, md: 4 } }}>
        {/* Thanh tìm kiếm nhanh trên trang chủ */}
        <HomeSearchBar />

        {/* Khối "Tiếp tục xem" chỉ xuất hiện khi người dùng ĐÃ ĐĂNG NHẬP */}
        {isAuthenticated && continueWatchingItems.length > 0 && (
          <ContinueWatching items={continueWatchingItems} />
        )}

        {/* Horizontal Carousel Anime mới cập nhật */}
        {isLoadingLatest ? (
          <Stack direction="row" spacing={2} sx={{ mb: 6, overflow: "hidden" }}>
            {Array.from({ length: 6 }).map((_, idx) => (
              <Skeleton
                key={idx}
                variant="rounded"
                width={200}
                height={300}
                sx={{ bgcolor: "#141414", flexShrink: 0 }}
              />
            ))}
          </Stack>
        ) : (
          <NewUpdatedCarousel items={carouselItems} />
        )}

        {/* 2-Column Grid: Favorite Anime + Anime Rankings */}
        <Grid container spacing={4} sx={{ mb: 6 }}>
          <Grid size={{ xs: 12, lg: 8 }}>
            {isLoadingPopular ? (
              <Grid container spacing={2}>
                {Array.from({ length: 8 }).map((_, idx) => (
                  <Grid key={idx} size={{ xs: 6, sm: 4, md: 3 }}>
                    <Skeleton
                      variant="rounded"
                      height={260}
                      sx={{ bgcolor: "#141414" }}
                    />
                  </Grid>
                ))}
              </Grid>
            ) : (
              <FavoriteAnimeGrid items={favoriteItems} />
            )}
          </Grid>
          <Grid size={{ xs: 12, lg: 4 }}>
            {isLoadingRank ? (
              <Stack spacing={1.5}>
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Skeleton
                    key={idx}
                    variant="rounded"
                    height={76}
                    sx={{ bgcolor: "#141414" }}
                  />
                ))}
              </Stack>
            ) : (
              <AnimeRanking items={rankItems} />
            )}
          </Grid>
        </Grid>
      </Container>

      {/* 4. Footer */}
      <Footer />
    </Box>
  );
}
