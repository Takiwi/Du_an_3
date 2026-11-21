"use client";

import React from "react";
import { Box, Container, Grid } from "@mui/material";

import Navbar from "./widgets/Navbar/Navbar";
import HeroBanner from "./widgets/HeroBanner/HeroBanner";
import HomeSearchBar from "./widgets/HomeSearchBar/HomeSearchBar";
import ContinueWatching from "./widgets/ContinueWatching/ContinueWatching";
import NewUpdatedCarousel from "./widgets/NewUpdatedCarousel/NewUpdatedCarousel";
import FavoriteAnimeGrid from "./widgets/FavoriteAnimeGrid/FavoriteAnimeGrid";
import AnimeRanking from "./widgets/AnimeRanking/AnimeRanking";
import Footer from "./widgets/Footer/Footer";

import { useAuth } from "@/libs/context/auth.context";
import {
  mockCarouselList,
  mockAnime4x3List,
  mockRanks,
  mockContinueWatchingList,
} from "./data/home.data";

export default function HomePage() {
  const { isAuthenticated } = useAuth();

  return (
    <Box sx={{ minHeight: "100vh", backgroundColor: "#000000", color: "#FFFFFF" }}>
      {/* 1. Header / Navbar (Tự động thích ứng Guest vs Authenticated) */}
      <Navbar />

      {/* 2. Hero Banner (Tự động thích ứng Guest vs Authenticated) */}
      <HeroBanner />

      {/* 3. Main Content Container */}
      <Container maxWidth="xl" component="main" sx={{ mt: 5, px: { xs: 2, md: 4 } }}>
        {/* Thanh tìm kiếm nhanh trên trang chủ */}
        <HomeSearchBar />

        {/* Khối "Tiếp tục xem" chỉ xuất hiện khi người dùng ĐÃ ĐĂNG NHẬP */}
        {isAuthenticated && (
          <ContinueWatching items={mockContinueWatchingList} />
        )}

        {/* Horizontal Carousel Anime mới cập nhật */}
        <NewUpdatedCarousel items={mockCarouselList} />

        {/* 2-Column Grid: Favorite Anime (4x3 layout) + Anime Rankings */}
        <Grid container spacing={4} sx={{ mb: 6 }}>
          <Grid size={{ xs: 12, lg: 8 }}>
            <FavoriteAnimeGrid items={mockAnime4x3List} />
          </Grid>
          <Grid size={{ xs: 12, lg: 4 }}>
            <AnimeRanking items={mockRanks} />
          </Grid>
        </Grid>
      </Container>

      {/* 4. Footer */}
      <Footer />
    </Box>
  );
}
