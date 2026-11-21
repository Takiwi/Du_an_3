"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Box, Stack, Typography, LinearProgress, IconButton } from "@mui/material";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import { SectionHeader, useNotify } from "@/components/ui";
import { ContinueWatchingItem } from "../../data/home.data";

interface ContinueWatchingProps {
  items: ContinueWatchingItem[];
}

export default function ContinueWatching({ items }: ContinueWatchingProps) {
  const notify = useNotify();

  if (!items || items.length === 0) return null;

  return (
    <Box component="section" sx={{ mb: 6 }}>
      <SectionHeader
        title="Tiếp Tục Xem"
        action={
          <Typography
            component="button"
            onClick={() => notify.info("Mở toàn bộ lịch sử xem phim")}
            sx={{
              background: "none",
              border: "none",
              p: 0,
              fontSize: "0.875rem",
              fontWeight: 500,
              color: "#E5232F",
              cursor: "pointer",
              "&:hover": { textDecoration: "underline" },
            }}
          >
            Lịch sử xem →
          </Typography>
        }
      />

      <Box
        sx={{
          display: "flex",
          gap: 2.5,
          overflowX: "auto",
          pb: 1.5,
          pt: 0.5,
          "&::-webkit-scrollbar": { height: 6 },
          "&::-webkit-scrollbar-thumb": { backgroundColor: "#2A2A2A", borderRadius: 3 },
        }}
      >
        {items.map((item) => (
          <Box
            key={item.id}
            sx={{
              flex: { xs: "0 0 280px", sm: "0 0 320px", md: "0 0 360px" },
              backgroundColor: "#141414",
              border: "1px solid #2A2A2A",
              borderRadius: "8px",
              overflow: "hidden",
              transition: "transform 200ms ease, border-color 200ms ease, box-shadow 200ms ease",
              "&:hover": {
                transform: "translateY(-4px)",
                borderColor: "#E5232F",
                boxShadow: "0 10px 24px rgba(229, 35, 47, 0.15)",
                "& .play-btn": {
                  transform: "scale(1.1)",
                  backgroundColor: "#E5232F",
                },
              },
            }}
          >
            {/* Thumbnail với Play Button & Tiến độ xem */}
            <Link
              href={`/anime/${item.animeId}`}
              style={{ textDecoration: "none", display: "block" }}
            >
              <Box sx={{ position: "relative", width: "100%", height: 160 }}>
                <Image
                  src={item.thumbnail}
                  alt={item.animeTitle}
                  fill
                  style={{ objectFit: "cover" }}
                />
                <Box
                  sx={{
                    position: "absolute",
                    inset: 0,
                    background: "linear-gradient(0deg, rgba(0,0,0,0.8) 0%, transparent 60%)",
                  }}
                />

                {/* Nút Play ở giữa thumbnail */}
                <Box
                  sx={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <IconButton
                    className="play-btn"
                    sx={{
                      backgroundColor: "rgba(0, 0, 0, 0.7)",
                      border: "1px solid rgba(255, 255, 255, 0.3)",
                      color: "#FFFFFF",
                      transition: "transform 150ms ease, background-color 150ms ease",
                    }}
                  >
                    <PlayArrowIcon />
                  </IconButton>
                </Box>

                {/* Badge số tập */}
                <Box
                  sx={{
                    position: "absolute",
                    bottom: 8,
                    left: 10,
                    px: 1,
                    py: 0.25,
                    borderRadius: "4px",
                    backgroundColor: "rgba(0, 0, 0, 0.75)",
                    border: "1px solid #2A2A2A",
                    fontSize: "0.75rem",
                    fontWeight: 600,
                    color: "#FFFFFF",
                  }}
                >
                  Tập {item.episodeNumber}
                </Box>

                {/* Thời gian đã xem */}
                <Box
                  sx={{
                    position: "absolute",
                    bottom: 8,
                    right: 10,
                    fontSize: "0.6875rem",
                    fontWeight: 500,
                    color: "#B3B3B3",
                  }}
                >
                  {item.progressText}
                </Box>
              </Box>

              {/* Thanh tiến trình màu đỏ */}
              <LinearProgress
                variant="determinate"
                value={item.progressPercent}
                sx={{
                  height: 4,
                  backgroundColor: "#2A2A2A",
                  "& .MuiLinearProgress-bar": {
                    backgroundColor: "#E5232F",
                  },
                }}
              />

              {/* Tiêu đề & Thông tin */}
              <Box sx={{ p: 1.75 }}>
                <Typography
                  sx={{
                    fontWeight: 700,
                    fontSize: "0.9375rem",
                    color: "#FFFFFF",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    mb: 0.5,
                  }}
                >
                  {item.animeTitle}
                </Typography>
                <Typography
                  sx={{
                    fontSize: "0.8125rem",
                    color: "#B3B3B3",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {item.episodeTitle}
                </Typography>
              </Box>
            </Link>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
