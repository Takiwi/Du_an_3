"use client";

import React from "react";
import Link from "next/link";
import { Box, Grid } from "@mui/material";
import { PosterCard, SectionHeader } from "@/components/ui";
import { RecommendedAnimeDto } from "@/contracts/anime.contract";

interface RelatedAnimeProps {
  items: RecommendedAnimeDto[];
}

export default function RelatedAnime({ items }: RelatedAnimeProps) {
  return (
    <Box component="section" sx={{ mb: 6 }}>
      <SectionHeader title="Anime Đề Xuất Cùng Thể Loại" />

      <Grid container spacing={2}>
        {items.map((anime) => (
          <Grid key={anime.id} size={{ xs: 6, sm: 3 }}>
            <Link
              href={`/anime/${anime.id}`}
              style={{ textDecoration: "none", color: "inherit", display: "block" }}
            >
              <PosterCard
                title={anime.title}
                imageUrl={anime.posterUrl}
                episodeBadge={anime.episode}
                subBadge={anime.sub}
                rating={anime.rating}
                year={anime.year}
                compact={true}
              />
            </Link>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
