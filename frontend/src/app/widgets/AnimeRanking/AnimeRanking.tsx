"use client";

import React from "react";
import Link from "next/link";
import { Box, Stack, Typography } from "@mui/material";
import { RankItem, SectionHeader } from "@/components/ui";
import { UIRankAnimeItem } from "@/libs/utils/anime-mapper.util";

interface AnimeRankingProps {
  items: UIRankAnimeItem[];
}

export default function AnimeRanking({ items }: AnimeRankingProps) {
  return (
    <aside>
      <SectionHeader
        title="Bảng Xếp Hạng"
        action={
          <Link
            href="/top"
            style={{
              fontSize: "0.875rem",
              fontWeight: 500,
              color: "#E5232F",
              textDecoration: "none",
            }}
          >
            Xem thêm →
          </Link>
        }
      />

      {items.length === 0 ? (
        <Box
          sx={{
            p: 3,
            borderRadius: "8px",
            backgroundColor: "#141414",
            border: "1px solid #2A2A2A",
            textAlign: "center",
          }}
        >
          <Typography sx={{ fontSize: "0.875rem", color: "#8C8C8C" }}>
            Chưa có dữ liệu bảng xếp hạng.
          </Typography>
        </Box>
      ) : (
        <Stack spacing={1.5}>
          {items.map((item) => (
            <Link
              key={item.id}
              href={`/anime/${item.id}`}
              style={{ textDecoration: "none", color: "inherit", display: "block" }}
            >
              <RankItem
                rank={item.rank}
                title={item.title}
                imageUrl={item.image}
                rating={item.rating}
                views={item.views}
                categories={item.categories}
              />
            </Link>
          ))}
        </Stack>
      )}
    </aside>
  );
}
