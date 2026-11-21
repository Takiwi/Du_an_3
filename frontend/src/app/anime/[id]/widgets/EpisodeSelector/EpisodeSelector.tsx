"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Box,
  Grid,
  Typography,
  LinearProgress,
  IconButton,
  TextField,
  InputAdornment,
} from "@mui/material";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import SearchIcon from "@mui/icons-material/Search";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

import { SectionHeader, Badge } from "@/components/ui";
import { EpisodeDetailDto } from "@/contracts/anime.contract";

interface EpisodeSelectorProps {
  animeId: string;
  episodes: EpisodeDetailDto[];
  isAuthenticated: boolean;
}

export default function EpisodeSelector({
  animeId,
  episodes,
  isAuthenticated,
}: EpisodeSelectorProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredEpisodes = episodes.filter((ep) =>
    ep.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    `tập ${ep.episodeNumber}`.includes(searchQuery.toLowerCase())
  );

  return (
    <Box component="section" sx={{ mb: 6 }}>
      <SectionHeader
        title={`Danh Sách Tập Phim (${episodes.length} Tập)`}
        action={
          <TextField
            placeholder="Tìm tập..."
            size="small"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: "#B3B3B3", fontSize: "1rem" }} />
                  </InputAdornment>
                ),
              },
            }}
            sx={{
              width: { xs: 130, sm: 180 },
              "& .MuiOutlinedInput-root": {
                height: 34,
                fontSize: "0.8125rem",
                backgroundColor: "#141414",
              },
            }}
          />
        }
      />

      {/* Grid danh sách các tập phim */}
      <Grid container spacing={2}>
        {filteredEpisodes.map((ep) => {
          const isCompleted =
            ep.progressSeconds && ep.duration && ep.progressSeconds >= ep.duration * 0.9;
          const progressPercent =
            ep.progressSeconds && ep.duration
              ? Math.min(100, Math.round((ep.progressSeconds / ep.duration) * 100))
              : 0;

          return (
            <Grid key={ep.id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
              <Link
                href={`/watch/${animeId}/${ep.episodeNumber}`}
                style={{ textDecoration: "none", color: "inherit", display: "block" }}
              >
                <Box
                  sx={{
                    backgroundColor: "#141414",
                    border: "1px solid #2A2A2A",
                    borderRadius: "8px",
                    overflow: "hidden",
                    transition: "transform 180ms ease, border-color 180ms ease",
                    "&:hover": {
                      transform: "translateY(-3px)",
                      borderColor: "#E5232F",
                      "& .play-overlay": {
                        opacity: 1,
                        transform: "translate(-50%, -50%) scale(1)",
                      },
                    },
                  }}
                >
                  {/* Thumbnail tập phim */}
                  <Box sx={{ position: "relative", width: "100%", height: 130 }}>
                    <Image
                      src={ep.thumbnailUrl}
                      alt={ep.title}
                      fill
                      style={{ objectFit: "cover" }}
                    />
                    <Box
                      sx={{
                        position: "absolute",
                        inset: 0,
                        background:
                          "linear-gradient(0deg, rgba(0,0,0,0.85) 0%, transparent 60%)",
                      }}
                    />

                    {/* Badge số tập */}
                    <Box sx={{ position: "absolute", top: 8, left: 8 }}>
                      <Badge variant="primary" size="small">
                        Tập {ep.episodeNumber}
                      </Badge>
                    </Box>

                    {/* Trạng thái đã xem xong */}
                    {isAuthenticated && isCompleted && (
                      <Box
                        sx={{
                          position: "absolute",
                          top: 8,
                          right: 8,
                          display: "flex",
                          alignItems: "center",
                          gap: 0.5,
                          px: 0.75,
                          py: 0.25,
                          borderRadius: "4px",
                          backgroundColor: "rgba(0, 0, 0, 0.75)",
                          border: "1px solid #2A2A2A",
                          color: "#2ECC71",
                          fontSize: "0.6875rem",
                          fontWeight: 600,
                        }}
                      >
                        <CheckCircleIcon sx={{ fontSize: 13 }} /> Đã xem
                      </Box>
                    )}

                    {/* Thời lượng */}
                    <Box
                      sx={{
                        position: "absolute",
                        bottom: 6,
                        right: 8,
                        fontSize: "0.6875rem",
                        color: "#B3B3B3",
                        fontWeight: 500,
                      }}
                    >
                      {Math.floor(ep.duration / 60)}:
                      {(ep.duration % 60).toString().padStart(2, "0")}
                    </Box>

                    {/* Play Hover Overlay */}
                    <Box
                      className="play-overlay"
                      sx={{
                        position: "absolute",
                        top: "50%",
                        left: "50%",
                        transform: "translate(-50%, -50%) scale(0.8)",
                        opacity: 0,
                        transition: "opacity 180ms ease, transform 180ms ease",
                        width: 38,
                        height: 38,
                        borderRadius: "50%",
                        backgroundColor: "#E5232F",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxShadow: "0 4px 14px rgba(229, 35, 47, 0.5)",
                      }}
                    >
                      <PlayArrowIcon sx={{ color: "#FFFFFF", fontSize: "1.4rem" }} />
                    </Box>
                  </Box>

                  {/* Thanh tiến trình xem phim */}
                  {isAuthenticated && progressPercent > 0 && !isCompleted && (
                    <LinearProgress
                      variant="determinate"
                      value={progressPercent}
                      sx={{
                        height: 3,
                        backgroundColor: "#1F1F1F",
                        "& .MuiLinearProgress-bar": {
                          backgroundColor: "#E5232F",
                        },
                      }}
                    />
                  )}

                  {/* Tiêu đề tập phim */}
                  <Box sx={{ p: 1.25 }}>
                    <Typography
                      sx={{
                        fontSize: "0.8125rem",
                        fontWeight: 600,
                        color: "#FFFFFF",
                        lineHeight: 1.35,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        display: "-webkit-box",
                        WebkitLineClamp: 1,
                        WebkitBoxOrient: "vertical",
                      }}
                    >
                      {ep.title}
                    </Typography>
                  </Box>
                </Box>
              </Link>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
}
