"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Box, Container, Stack, Typography } from "@mui/material";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder";
import BookmarkIcon from "@mui/icons-material/Bookmark";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { Badge, Button, useNotify } from "@/components/ui";
import { useAuth } from "@/libs/context/auth.context";

export default function HeroBanner() {
  const notify = useNotify();
  const { isAuthenticated } = useAuth();
  const [isBookmarked, setIsBookmarked] = useState(false);

  const handleBookmarkToggle = () => {
    if (!isAuthenticated) {
      notify.warning("Vui lòng đăng nhập để lưu anime vào danh sách yêu thích!");
      return;
    }
    setIsBookmarked((prev) => !prev);
    notify.success(
      isBookmarked
        ? "Đã bỏ lưu khỏi danh sách yêu thích"
        : "Đã lưu vào danh sách anime yêu thích của bạn!"
    );
  };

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
          src="/banner.jpg"
          alt="Hero Anime Banner"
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
            <Badge variant="surface">Tập 12 Mới nhất</Badge>
            <Badge variant="warning">★ 8.8 / 10</Badge>
            <Badge variant="outline">2026</Badge>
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
            My Dress-Up Darling: Sono Bisque Doll wa Koi wo Suru
          </Typography>

          {/* Description (Inter 400, max ~80 words) */}
          <Typography
            variant="body1"
            sx={{
              color: "#B3B3B3",
              fontSize: { xs: "0.9375rem", sm: "1rem" },
              lineHeight: 1.6,
              mb: 3.5,
            }}
          >
            Gojou Wakana là một nam sinh trung học với đam mê mãnh liệt trở thành nghệ nhân làm búp bê
            Hina truyền thống. Cuộc sống tĩnh lặng của cậu bỗng chốc đảo lộn khi gặp gỡ cô nàng gyaru
            xinh đẹp, hoạt bát Kitagawa Marin cùng lời đề nghị may trang phục cosplay đầy bất ngờ.
          </Typography>

          {/* Hero Actions (Tùy biến theo trạng thái Login) */}
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <Link
              href="/anime/my-dress-up-darling-s2"
              style={{ textDecoration: "none" }}
            >
              <Button
                variant="primary"
                size="large"
                startIcon={<PlayArrowIcon />}
              >
                {isAuthenticated
                  ? "Xem tiếp Tập 4 (16:20)"
                  : "Xem ngay Tập 1"}
              </Button>
            </Link>

            <Button
              variant={isBookmarked ? "secondary" : "secondary"}
              size="large"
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
              href="/anime/my-dress-up-darling-s2"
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
