"use client";

import React, { useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { Box, Container, Skeleton, Stack, Typography } from "@mui/material";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder";
import BookmarkIcon from "@mui/icons-material/Bookmark";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { Badge, Button, useNotify } from "@/components/ui";
import { useAuth } from "@/libs/context/auth.context";
import { useAnimeControllerAnimeFeatured } from "@/generated/anime/anime/anime";
import {
  getBookmarkControllerGetBookmarksQueryKey,
  useBookmarkControllerCreate,
  useBookmarkControllerDelete,
  useBookmarkControllerGetBookmarks,
} from "@/generated/user/bookmark/bookmark";
import { mapAnimeDtoToDetail } from "@/libs/utils/anime-mapper.util";
import { parseApiError } from "@/libs/utils/api-error.util";
import { useQueryClient } from "@tanstack/react-query";

export default function HeroBanner() {
  const notify = useNotify();
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const { data: featuredRes, isLoading } = useAnimeControllerAnimeFeatured();

  const featuredAnime = useMemo(() => {
    const first = featuredRes?.data?.items?.[0];
    return first ? mapAnimeDtoToDetail(first) : null;
  }, [featuredRes]);

  const { data: bookmarksRes } = useBookmarkControllerGetBookmarks(
    { page: 1, limit: 100 },
    { query: { enabled: isAuthenticated } }
  );

  const isBookmarked = useMemo(() => {
    if (!featuredAnime) return false;
    const list = bookmarksRes?.data?.items ?? [];
    return list.some((b) => b.id === featuredAnime.id);
  }, [bookmarksRes, featuredAnime]);

  const { mutate: createBookmark, isPending: isAddingBookmark } =
    useBookmarkControllerCreate({
      mutation: {
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: getBookmarkControllerGetBookmarksQueryKey(),
          });
          notify.success("Đã lưu vào danh sách anime yêu thích của bạn!");
        },
        onError: (err) => {
          notify.error(parseApiError(err, "Không thể lưu vào danh sách."));
        },
      },
    });

  const { mutate: deleteBookmark, isPending: isRemovingBookmark } =
    useBookmarkControllerDelete({
      mutation: {
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: getBookmarkControllerGetBookmarksQueryKey(),
          });
          notify.success("Đã bỏ lưu khỏi danh sách yêu thích");
        },
        onError: (err) => {
          notify.error(parseApiError(err, "Không thể bỏ lưu khỏi danh sách."));
        },
      },
    });

  const handleBookmarkToggle = () => {
    if (!featuredAnime) return;
    if (!isAuthenticated) {
      notify.warning("Vui lòng đăng nhập để lưu anime vào danh sách yêu thích!");
      return;
    }
    if (isAddingBookmark || isRemovingBookmark) return;

    if (isBookmarked) {
      deleteBookmark({ id: featuredAnime.id });
    } else {
      createBookmark({ id: featuredAnime.id });
    }
  };

  if (isLoading) {
    return (
      <Box
        component="section"
        sx={{
          position: "relative",
          width: "100%",
          minHeight: { xs: 440, md: 560 },
          display: "flex",
          alignItems: "center",
          borderBottom: "1px solid #2A2A2A",
          backgroundColor: "#0A0A0A",
        }}
      >
        <Container maxWidth="xl" sx={{ py: 6 }}>
          <Box sx={{ maxWidth: { xs: "100%", md: 680 } }}>
            <Skeleton variant="rounded" width={280} height={28} sx={{ bgcolor: "#1F1F1F", mb: 2 }} />
            <Skeleton variant="text" width="90%" height={56} sx={{ bgcolor: "#1F1F1F", mb: 1.5 }} />
            <Skeleton variant="text" width="100%" height={24} sx={{ bgcolor: "#1F1F1F" }} />
            <Skeleton variant="text" width="80%" height={24} sx={{ bgcolor: "#1F1F1F", mb: 3 }} />
            <Stack direction="row" spacing={2}>
              <Skeleton variant="rounded" width={160} height={44} sx={{ bgcolor: "#1F1F1F" }} />
              <Skeleton variant="rounded" width={180} height={44} sx={{ bgcolor: "#1F1F1F" }} />
            </Stack>
          </Box>
        </Container>
      </Box>
    );
  }

  if (!featuredAnime) {
    return null;
  }

  const episodeLabel = featuredAnime.totalEpisodes
    ? `${featuredAnime.totalEpisodes} Tập`
    : featuredAnime.status === "ONGOING"
      ? "Đang phát sóng"
      : "Hoàn thành";

  return (
    <Box
      component="section"
      sx={{
        position: "relative",
        width: "100%",
        minHeight: { xs: 440, md: 560 },
        display: "flex",
        alignItems: "center",
        overflow: "hidden",
        borderBottom: "1px solid #2A2A2A",
      }}
    >
      {/* Background Image with Gradient Overlay */}
      <Box sx={{ position: "absolute", inset: 0, zIndex: 1 }}>
        <Image
          src={featuredAnime.bannerUrl}
          alt={featuredAnime.title}
          fill
          priority
          style={{ objectFit: "cover", objectPosition: "center 25%" }}
        />
        {/* Subtle horizontal & bottom dark vignettes */}
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(90deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.75) 45%, rgba(0,0,0,0.3) 100%), linear-gradient(0deg, rgba(0,0,0,1) 0%, transparent 60%)",
          }}
        />
      </Box>

      {/* Hero Content */}
      <Container maxWidth="xl" sx={{ position: "relative", zIndex: 2, py: 6 }}>
        <Box sx={{ maxWidth: { xs: "100%", md: 680 } }}>
          {/* Badges row */}
          <Stack direction="row" spacing={1} sx={{ mb: 2, alignItems: "center", flexWrap: "wrap", gap: 1 }}>
            <Badge variant="primary">Nổi bật hôm nay</Badge>
            <Badge variant="surface">{episodeLabel}</Badge>
            <Badge variant="warning">★ {featuredAnime.rating.toFixed(1)} / 10</Badge>
            <Badge variant="outline">{featuredAnime.year}</Badge>
          </Stack>

          {/* Headline (Be Vietnam Pro 700) */}
          <Typography
            variant="h1"
            sx={{
              color: "#FFFFFF",
              fontSize: { xs: "1.875rem", sm: "2.35rem", md: "2.75rem" },
              mb: 2,
              lineHeight: 1.25,
            }}
          >
            {featuredAnime.title}
          </Typography>

          {/* Description (Inter 400) */}
          <Typography
            variant="body1"
            sx={{
              color: "#B3B3B3",
              fontSize: { xs: "0.9375rem", sm: "1rem" },
              lineHeight: 1.6,
              mb: 3.5,
              display: "-webkit-box",
              WebkitLineClamp: 3,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {featuredAnime.description}
          </Typography>

          {/* Hero Actions */}
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <Link
              href={`/watch/${featuredAnime.id}/1`}
              style={{ textDecoration: "none" }}
            >
              <Button
                variant="primary"
                size="large"
                startIcon={<PlayArrowIcon />}
              >
                Xem ngay Tập 1
              </Button>
            </Link>

            <Button
              variant="secondary"
              size="large"
              disabled={isAddingBookmark || isRemovingBookmark}
              startIcon={isBookmarked ? <BookmarkIcon sx={{ color: "#E5232F" }} /> : <BookmarkBorderIcon />}
              onClick={handleBookmarkToggle}
              sx={{
                borderColor: isBookmarked ? "#E5232F" : undefined,
                color: isBookmarked ? "#FFFFFF" : undefined,
              }}
            >
              {isBookmarked ? "Đã lưu vào danh sách" : "Thêm vào danh sách"}
            </Button>

            <Link
              href={`/anime/${featuredAnime.id}`}
              style={{ textDecoration: "none" }}
            >
              <Button
                variant="outline"
                size="large"
                startIcon={<InfoOutlinedIcon />}
              >
                Chi tiết phim
              </Button>
            </Link>
          </Stack>
        </Box>
      </Container>
    </Box>
  );
}
