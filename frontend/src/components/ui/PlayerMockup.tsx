"use client";

import { Box, IconButton, Slider, Stack, Typography } from "@mui/material";
import Image from "next/image";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import PauseIcon from "@mui/icons-material/Pause";
import VolumeUpIcon from "@mui/icons-material/VolumeUp";
import FullscreenIcon from "@mui/icons-material/Fullscreen";
import SettingsIcon from "@mui/icons-material/Settings";
import SkipNextIcon from "@mui/icons-material/SkipNext";
import Badge from "./Badge";
import { useState } from "react";

interface PlayerMockupProps {
  posterImage: string;
  animeTitle: string;
  episodeTitle: string;
}

export default function PlayerMockup({
  posterImage,
  animeTitle,
  episodeTitle,
}: PlayerMockupProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(38); // 38%
  const [volume, setVolume] = useState(70);

  return (
    <Box
      sx={{
        position: "relative",
        width: "100%",
        borderRadius: "8px",
        overflow: "hidden",
        backgroundColor: "#000000",
        border: "1px solid #2A2A2A",
        boxShadow: "0 8px 32px rgba(0,0,0,0.8)",
      }}
    >
      {/* 16:9 Video Aspect Ratio Canvas */}
      <Box
        sx={{
          position: "relative",
          width: "100%",
          paddingTop: "56.25%", // 16:9 Aspect Ratio
        }}
      >
        <Image
          src={posterImage}
          alt={animeTitle}
          fill
          style={{ objectFit: "cover", filter: "brightness(0.7)" }}
        />

        {/* Center Play Button when paused */}
        {!isPlaying && (
          <IconButton
            onClick={() => setIsPlaying(true)}
            sx={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: 72,
              height: 72,
              backgroundColor: "rgba(229, 35, 47, 0.9)",
              color: "#FFFFFF",
              "&:hover": {
                backgroundColor: "#C41E29",
                transform: "translate(-50%, -50%) scale(1.08)",
              },
              transition: "transform 180ms ease, background-color 180ms ease",
            }}
          >
            <PlayArrowIcon sx={{ fontSize: "3rem" }} />
          </IconButton>
        )}

        {/* Top Info Bar */}
        <Box
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            p: 2,
            background: "linear-gradient(to bottom, rgba(0,0,0,0.8) 0%, transparent 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Box>
            <Typography sx={{ fontWeight: 700, fontSize: "1rem", color: "#FFFFFF" }}>
              {animeTitle}
            </Typography>
            <Typography sx={{ fontSize: "0.8125rem", color: "#B3B3B3" }}>
              {episodeTitle}
            </Typography>
          </Box>
          <Badge variant="primary">FHD 1080p</Badge>
        </Box>

        {/* Bottom Custom Control Bar */}
        <Box
          sx={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            background: "linear-gradient(to top, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.4) 70%, transparent 100%)",
            px: 2,
            pt: 2,
            pb: 1.5,
          }}
        >
          {/* Progress Bar (MUI Slider with primary red) */}
          <Slider
            size="small"
            value={progress}
            onChange={(_, val) => setProgress(val as number)}
            sx={{
              color: "#E5232F",
              height: 4,
              padding: "8px 0",
              "& .MuiSlider-thumb": {
                width: 12,
                height: 12,
                transition: "0.2s cubic-bezier(.47,1.64,.41,.8)",
                "&:before": {
                  boxShadow: "0 2px 12px 0 rgba(0,0,0,0.4)",
                },
                "&:hover, &.Mui-focusVisible": {
                  boxShadow: "0px 0px 0px 8px rgba(229, 35, 47, 0.16)",
                },
                "&.Mui-active": {
                  width: 16,
                  height: 16,
                },
              },
              "& .MuiSlider-rail": {
                opacity: 0.35,
                backgroundColor: "#FFFFFF",
              },
            }}
          />

          {/* Controls Row */}
          <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between" }}>
            <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
              <IconButton
                size="small"
                onClick={() => setIsPlaying(!isPlaying)}
                sx={{ color: "#FFFFFF" }}
              >
                {isPlaying ? <PauseIcon /> : <PlayArrowIcon />}
              </IconButton>
              <IconButton size="small" sx={{ color: "#FFFFFF" }}>
                <SkipNextIcon />
              </IconButton>

              {/* Volume Slider Mock */}
              <Stack direction="row" spacing={1} sx={{ alignItems: "center", width: 110 }}>
                <VolumeUpIcon sx={{ color: "#FFFFFF", fontSize: "1.25rem" }} />
                <Slider
                  size="small"
                  value={volume}
                  onChange={(_, val) => setVolume(val as number)}
                  sx={{
                    color: "#FFFFFF",
                    height: 3,
                    "& .MuiSlider-thumb": { width: 10, height: 10 },
                  }}
                />
              </Stack>

              <Typography sx={{ fontSize: "0.75rem", color: "#B3B3B3", ml: 1 }}>
                08:42 / 24:10
              </Typography>
            </Stack>

            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <IconButton size="small" sx={{ color: "#FFFFFF" }}>
                <SettingsIcon sx={{ fontSize: "1.25rem" }} />
              </IconButton>
              <IconButton size="small" sx={{ color: "#FFFFFF" }}>
                <FullscreenIcon sx={{ fontSize: "1.5rem" }} />
              </IconButton>
            </Stack>
          </Stack>
        </Box>
      </Box>
    </Box>
  );
}
