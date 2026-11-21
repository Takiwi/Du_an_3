"use client";

import React from "react";
import { Box, Stack, Typography, Divider } from "@mui/material";
import { AnimeDetailDto } from "@/contracts/anime.contract";

interface AnimeInfoSidebarProps {
  anime: AnimeDetailDto;
}

export default function AnimeInfoSidebar({ anime }: AnimeInfoSidebarProps) {
  const metaRows = [
    { label: "Định dạng", value: anime.type },
    { label: "Số tập", value: `${anime.totalEpisodes || "?"} tập` },
    { label: "Thời lượng", value: anime.duration },
    { label: "Trạng thái", value: anime.status === "ONGOING" ? "Đang phát sóng" : "Hoàn thành" },
    { label: "Mùa chiếu", value: `${anime.season} ${anime.year}` },
    { label: "Studio", value: anime.studios.join(", ") },
    { label: "Tác giả", value: anime.authors.join(", ") },
    { label: "Ngày phát sóng", value: anime.releaseDate || "08/01/2026" },
    { label: "Lượt xem", value: anime.views.toLocaleString("vi-VN") },
    { label: "Lượt bình chọn", value: `${anime.ratingCount.toLocaleString("vi-VN")} đánh giá` },
  ];

  return (
    <Box
      component="aside"
      sx={{
        p: 2.5,
        backgroundColor: "#141414",
        border: "1px solid #2A2A2A",
        borderRadius: "8px",
      }}
    >
      <Typography
        sx={{
          fontSize: "1rem",
          fontWeight: 700,
          color: "#FFFFFF",
          mb: 2,
          pb: 1,
          borderBottom: "1px solid #2A2A2A",
        }}
      >
        Thông Tin Phim
      </Typography>

      <Stack spacing={1.5}>
        {metaRows.map((row, index) => (
          <Box
            key={row.label}
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: "0.8125rem",
            }}
          >
            <Typography sx={{ color: "#6B6B6B", fontSize: "0.8125rem" }}>
              {row.label}:
            </Typography>
            <Typography
              sx={{
                color: "#CCCCCC",
                fontWeight: 500,
                fontSize: "0.8125rem",
                textAlign: "right",
                maxWidth: 160,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {row.value}
            </Typography>
          </Box>
        ))}
      </Stack>

      <Divider sx={{ borderColor: "#2A2A2A", my: 2 }} />

      <Typography sx={{ fontSize: "0.75rem", color: "#6B6B6B", lineHeight: 1.5 }}>
        Dữ liệu được cập nhật tự động từ hệ thống AnimeWaifu CDN. Bản quyền thuộc về nhà sản xuất.
      </Typography>
    </Box>
  );
}
