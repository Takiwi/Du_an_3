"use client";

import React from "react";
import Link from "next/link";
import { Grid } from "@mui/material";
import { Button, PosterCard, SectionHeader } from "@/components/ui";
import { AnimeItem } from "../../data/home.data";

interface FavoriteAnimeGridProps {
  items: AnimeItem[];
}

export default function FavoriteAnimeGrid({ items }: FavoriteAnimeGridProps) {
  return (
    <section>
      <SectionHeader
        title="Anime Được Yêu Thích Nhất (Layout 4x3 — 12 Phim)"
        action={
          <Button variant="ghost" size="small" sx={{ color: "#E5232F" }}>
            Xem tất cả →
          </Button>
        }
      />

      {/* Lưới 4 cột x 3 dòng = 12 thẻ phim vừa vặn, khoảng cách sát đẹp */}
      <Grid container spacing={2}>
        {items.map((anime) => (
          <Grid key={anime.id} size={{ xs: 6, sm: 4, md: 3 }}>
            <Link
              href={`/anime/${anime.id}`}
              style={{ textDecoration: "none", color: "inherit", display: "block" }}
            >
              <PosterCard
                title={anime.title}
                imageUrl={anime.image}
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
    </section>
  );
}
