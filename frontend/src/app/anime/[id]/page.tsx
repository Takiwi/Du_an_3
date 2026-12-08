"use client";

import React, { use } from "react";
import Link from "next/link";
import {
  Box,
  CircularProgress,
  Container,
  Grid,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";

import Navbar from "@/app/widgets/Navbar/Navbar";
import Footer from "@/app/widgets/Footer/Footer";
import CommentSection from "@/app/widgets/CommentSection/CommentSection";
import { Button } from "@/components/ui";

import AnimeDetailHero from "./widgets/AnimeDetailHero/AnimeDetailHero";
import EpisodeSelector from "./widgets/EpisodeSelector/EpisodeSelector";
import AnimeInfoSidebar from "./widgets/AnimeInfoSidebar/AnimeInfoSidebar";
import CharacterVoiceCast from "./widgets/CharacterVoiceCast/CharacterVoiceCast";
import RatingDialog from "./widgets/RatingDialog/RatingDialog";
import RelatedAnime from "./widgets/RelatedAnime/RelatedAnime";

import { useAnimeDetail } from "./hooks/useAnimeDetail";

export default function AnimeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const animeId = resolvedParams.id;

  const {
    anime,
    isLoading,
    isError,
    isBookmarked,
    toggleBookmark,
    userRating,
    ratingDialogOpen,
    handleOpenRating,
    handleCloseRating,
    handleSaveRating,
    activeTab,
    setActiveTab,
    isAuthenticated,
  } = useAnimeDetail(animeId);

  if (isLoading) {
    return (
      <Box sx={{ minHeight: "100vh", backgroundColor: "#000000", color: "#FFFFFF" }}>
        <Navbar />
        <Box
          sx={{
            minHeight: "65vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 2,
          }}
        >
          <CircularProgress sx={{ color: "#E5232F" }} />
          <Typography sx={{ color: "#B3B3B3" }}>
            Đang tải thông tin anime...
          </Typography>
        </Box>
        <Footer />
      </Box>
    );
  }

  if (isError || !anime) {
    return (
      <Box sx={{ minHeight: "100vh", backgroundColor: "#000000", color: "#FFFFFF" }}>
        <Navbar />
        <Container maxWidth="md" sx={{ py: 10, textAlign: "center" }}>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }}>
            Không tìm thấy thông tin Anime
          </Typography>
          <Typography sx={{ color: "#8C8C8C", mb: 4 }}>
            Bộ phim có thể đã bị gỡ hoặc kết nối tới máy chủ đang gặp sự cố.
          </Typography>
          <Link href="/" style={{ textDecoration: "none" }}>
            <Button variant="primary">Quay về trang chủ</Button>
          </Link>
        </Container>
        <Footer />
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: "100vh", backgroundColor: "#000000", color: "#FFFFFF" }}>
      {/* 1. Header Navigation */}
      <Navbar />

      {/* 2. Hero Banner & Poster chi tiết */}
      <AnimeDetailHero
        anime={anime}
        isBookmarked={isBookmarked}
        onToggleBookmark={toggleBookmark}
        onOpenRating={handleOpenRating}
        userRating={userRating}
        isAuthenticated={isAuthenticated}
      />

      {/* 3. Main Content Container */}
      <Container maxWidth="xl" component="main" sx={{ mt: 5, px: { xs: 2, md: 4 } }}>
        <Grid container spacing={4}>
          {/* CỘT TRÁI (70%): Tabs nội dung, Tập phim, Nhân vật, Bình luận */}
          <Grid size={{ xs: 12, lg: 8 }}>
            {/* Navigation Tabs */}
            <Box sx={{ borderBottom: "1px solid #2A2A2A", mb: 4 }}>
              <Tabs
                value={activeTab}
                onChange={(_, val) => setActiveTab(val)}
                textColor="inherit"
                sx={{
                  minHeight: 44,
                  "& .MuiTabs-indicator": {
                    backgroundColor: "#E5232F",
                    height: 3,
                  },
                }}
              >
                <Tab
                  label={`Danh sách tập (${anime.episodes.length})`}
                  sx={{
                    fontSize: "0.9375rem",
                    fontWeight: 600,
                    color: "#B3B3B3",
                    textTransform: "none",
                    "&.Mui-selected": { color: "#FFFFFF" },
                  }}
                />
                <Tab
                  label={`Nhân vật & Lồng tiếng (${anime.characters.length})`}
                  sx={{
                    fontSize: "0.9375rem",
                    fontWeight: 600,
                    color: "#B3B3B3",
                    textTransform: "none",
                    "&.Mui-selected": { color: "#FFFFFF" },
                  }}
                />
                <Tab
                  label="Bình luận & Thảo luận"
                  sx={{
                    fontSize: "0.9375rem",
                    fontWeight: 600,
                    color: "#B3B3B3",
                    textTransform: "none",
                    "&.Mui-selected": { color: "#FFFFFF" },
                  }}
                />
              </Tabs>
            </Box>

            {/* Nội dung theo Tab đang chọn */}
            {activeTab === 0 && (
              <EpisodeSelector
                animeId={anime.id}
                episodes={anime.episodes}
                isAuthenticated={isAuthenticated}
              />
            )}

            {activeTab === 1 && (
              <CharacterVoiceCast characters={anime.characters} />
            )}

            {activeTab === 2 && (
              <CommentSection episodeId={anime.episodes[0]?.id} />
            )}

            {/* Phim đề xuất tương tự */}
            <RelatedAnime items={anime.recommendations} />
          </Grid>

          {/* CỘT PHẢI (30%): Thông tin chi tiết & Metadata */}
          <Grid size={{ xs: 12, lg: 4 }}>
            <AnimeInfoSidebar anime={anime} />
          </Grid>
        </Grid>
      </Container>

      {/* 4. Dialog đánh giá 10 sao */}
      <RatingDialog
        open={ratingDialogOpen}
        onClose={handleCloseRating}
        onSave={handleSaveRating}
        initialRating={userRating}
        animeTitle={anime.title}
      />

      {/* 5. Footer */}
      <Footer />
    </Box>
  );
}
