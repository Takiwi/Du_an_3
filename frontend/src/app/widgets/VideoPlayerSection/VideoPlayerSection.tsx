"use client";

import React from "react";
import { Box } from "@mui/material";
import { Badge, PlayerMockup, SectionHeader } from "@/components/ui";

export default function VideoPlayerSection() {
  return (
    <Box component="section" sx={{ mb: 6 }}>
      <SectionHeader
        title="Trình Phát Video Trực Tuyến (HLS Player Mockup)"
        action={<Badge variant="success">HLS Adaptive Streaming</Badge>}
      />
      <PlayerMockup
        posterImage="/wallpaperflare.com_wallpaper 11.jpg"
        animeTitle="My Dress-Up Darling Season 2"
        episodeTitle="Tập 01: Cuộc hẹn tại Akihabara"
      />
    </Box>
  );
}
