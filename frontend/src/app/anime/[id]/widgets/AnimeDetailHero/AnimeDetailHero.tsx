"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Box, Container, Stack, Typography, Chip } from "@mui/material";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder";
import BookmarkIcon from "@mui/icons-material/Bookmark";
import StarIcon from "@mui/icons-material/Star";
import ShareIcon from "@mui/icons-material/Share";

import { Badge, Button, useNotify } from "@/components/ui";
import { AnimeDetailDto } from "@/contracts/anime.contract";

interface AnimeDetailHeroProps {
  anime: AnimeDetailDto;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
  onOpenRating: () => void;
  userRating: number | null;
  isAuthenticated: boolean;
}

export default function AnimeDetailHero({
  anime,
  isBookmarked,
  onToggleBookmark,
  onOpenRating,
  userRating,
  isAuthenticated,
}: AnimeDetailHeroProps) {
  const notify = useNotify();

  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      notify.success("Đã sao chép liên kết trang phim vào clipboard!");
    }
  };

  return (
    <Box
      component="section"
      sx={{
        position: "relative",
        width: "100%",
        minHeight: { xs: 520, md: 540 },
        overflow: "hidden",
        borderBottom: "1px solid #2A2A2A",
        backgroundColor: "#000000",
      }}
    >
      {/* Background Banner with Heavy Gradient Overlay */}
      <Box sx={{ position: "absolute", inset: 0, zIndex: 1 }}>
        <Image
          src={anime.bannerUrl}
          alt={anime.title}
          fill
          priority
          style={{ objectFit: "cover", objectPosition: "center 20%", opacity: 0.35 }}
        />
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.85) 60%, #000000 100%), linear-gradient(90deg, #000000 0%, rgba(0,0,0,0.8) 35%, transparent 100%)",
          }}
        />
      </Box>

      {/* Main Hero Container */}
      <Container maxWidth="xl" sx={{ position: "relative", zIndex: 2, py: { xs: 4, md: 6 } }}>
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={{ xs: 3, md: 5 }}
          sx={{ alignItems: { xs: "center", md: "flex-start" } }}
        >
          {/* Poster Cột Trái (Tỷ lệ 2:3 - S3 300x450 specs) */}
          <Box
            sx={{
              flexShrink: 0,
              width: { xs: 200, sm: 240, md: 270 },
              position: "relative",
            }}
          >
            <Box
              sx={{
                position: "relative",
                width: "100%",
                paddingTop: "150%", // 2:3 ratio
                borderRadius: "10px",
                overflow: "hidden",
                border: "2px solid #2A2A2A",
                boxShadow: "0 16px 36px rgba(0, 0, 0, 0.8)",
              }}
            >
              <Image
                src={anime.posterUrl}
                alt={anime.title}
                fill
                priority
                style={{ objectFit: "cover" }}
              />

              {/* Status Badge */}
              <Box sx={{ position: "absolute", top: 10, left: 10, zIndex: 3 }}>
                <Badge variant="primary" size="medium">
                  {anime.status === "ONGOING" ? "Đang chiếu" : "Hoàn thành"}
                </Badge>
              </Box>

              {/* Rating Pill góc dưới */}
              <Box
                sx={{
                  position: "absolute",
                  bottom: 10,
                  right: 10,
                  px: 1.25,
                  py: 0.5,
                  borderRadius: "6px",
                  backgroundColor: "rgba(0, 0, 0, 0.85)",
                  border: "1px solid #2A2A2A",
                  display: "flex",
                  alignItems: "center",
                  gap: 0.5,
                  zIndex: 3,
                }}
              >
                <StarIcon sx={{ color: "#F5A623", fontSize: 16 }} />
                <Typography sx={{ fontWeight: 700, fontSize: "0.875rem", color: "#FFFFFF" }}>
                  {anime.rating}
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* Cột Phải: Metadata & Actions */}
          <Box sx={{ flex: 1, width: "100%" }}>
            {/* Badges Info Row */}
            <Stack direction="row" spacing={1} sx={{ mb: 1.5, flexWrap: "wrap", gap: 1 }}>
              <Badge variant="surface">{anime.type}</Badge>
              <Badge variant="outline">
                {anime.season} {anime.year}
              </Badge>
              <Badge variant="outline">{anime.duration}</Badge>
              {anime.rank && <Badge variant="warning">Top #{anime.rank} Mùa Này</Badge>}
            </Stack>

            {/* Tiêu đề chính */}
            <Typography
              variant="h1"
              sx={{
                fontSize: { xs: "1.75rem", sm: "2.25rem", md: "2.65rem" },
                fontWeight: 700,
                color: "#FFFFFF",
                letterSpacing: "-0.02em",
                lineHeight: 1.2,
                mb: 0.75,
              }}
            >
              {anime.title}
            </Typography>

            {/* Tiêu đề phụ (Japanese / English) */}
            <Typography
              sx={{
                fontSize: { xs: "0.875rem", sm: "0.9375rem" },
                color: "#B3B3B3",
                mb: 2,
              }}
            >
              {anime.japaneseTitle && <span>{anime.japaneseTitle} • </span>}
              <span>{anime.englishTitle}</span>
            </Typography>

            {/* Thể loại Chips */}
            <Stack direction="row" spacing={1} sx={{ mb: 3, flexWrap: "wrap", gap: 0.75 }}>
              {anime.categories.map((cat) => (
                <Chip
                  key={cat}
                  label={cat}
                  size="small"
                  sx={{
                    backgroundColor: "#141414",
                    border: "1px solid #2A2A2A",
                    color: "#CCCCCC",
                    fontSize: "0.75rem",
                    "&:hover": {
                      backgroundColor: "#1F1F1F",
                      color: "#FFFFFF",
                      borderColor: "#E5232F",
                    },
                    cursor: "pointer",
                  }}
                />
              ))}
            </Stack>

            {/* Mô tả tóm tắt */}
            <Typography
              sx={{
                fontSize: "0.9375rem",
                color: "#CCCCCC",
                lineHeight: 1.65,
                mb: 3.5,
                maxWidth: 820,
              }}
            >
              {anime.description}
            </Typography>

            {/* Hàng nút tương tác (Actions) */}
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={2}
              sx={{ flexWrap: "wrap", gap: 1.5 }}
            >
              {/* Nút Xem Phim */}
              {(() => {
                const watchedEps = anime.episodes.filter(
                  (ep) => (ep.progressSeconds ?? 0) > 0
                );
                const resumeEp =
                  watchedEps.length > 0
                    ? watchedEps[watchedEps.length - 1]
                    : anime.episodes[0];
                const targetEpNum = resumeEp?.episodeNumber ?? 1;
                const buttonLabel =
                  anime.episodes.length === 0
                    ? "Chưa có tập phim"
                    : watchedEps.length > 0
                      ? `Xem tiếp Tập ${targetEpNum}`
                      : `Xem ngay Tập ${targetEpNum}`;

                return (
                  <Link
                    href={`/watch/${anime.id}/${targetEpNum}`}
                    style={{
                      textDecoration: "none",
                      pointerEvents: anime.episodes.length === 0 ? "none" : "auto",
                    }}
                  >
                    <Button
                      variant="primary"
                      size="large"
                      disabled={anime.episodes.length === 0}
                      startIcon={<PlayArrowIcon />}
                      sx={{
                        px: 3.5,
                        height: 46,
                        fontSize: "1rem",
                        fontWeight: 700,
                      }}
                    >
                      {buttonLabel}
                    </Button>
                  </Link>
                );
              })()}

              {/* Nút Yêu thích / Theo dõi */}
              <Button
                variant={isBookmarked ? "secondary" : "secondary"}
                size="large"
                startIcon={
                  isBookmarked ? (
                    <BookmarkIcon sx={{ color: "#E5232F" }} />
                  ) : (
                    <BookmarkBorderIcon />
                  )
                }
                onClick={onToggleBookmark}
                sx={{
                  height: 46,
                  borderColor: isBookmarked ? "#E5232F" : undefined,
                  color: isBookmarked ? "#FFFFFF" : undefined,
                }}
              >
                {isBookmarked ? "Đang theo dõi" : "Thêm vào danh sách"}
              </Button>

              {/* Nút Đánh giá sao */}
              <Button
                variant="outline"
                size="large"
                startIcon={<StarIcon sx={{ color: userRating ? "#F5A623" : undefined }} />}
                onClick={onOpenRating}
                sx={{ height: 46 }}
              >
                {userRating ? `Đã đánh giá: ${userRating}/10` : "Đánh giá phim"}
              </Button>

              {/* Nút Chia sẻ */}
              <Button
                variant="outline"
                size="large"
                startIcon={<ShareIcon />}
                onClick={handleShare}
                sx={{ height: 46 }}
              >
                Chia sẻ
              </Button>
            </Stack>
          </Box>
        </Stack>
      </Container>
    </Box>
  );
}
