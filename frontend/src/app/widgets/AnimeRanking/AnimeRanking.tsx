"use client";

import React, { useState } from "react";
import { Box, Stack, Tab, Tabs } from "@mui/material";
import { RankItem, SectionHeader } from "@/components/ui";
import { RankAnimeItem } from "../../data/home.data";

interface AnimeRankingProps {
  items: RankAnimeItem[];
}

export default function AnimeRanking({ items }: AnimeRankingProps) {
  const [rankTab, setRankTab] = useState(0);

  return (
    <aside>
      <SectionHeader title="Bảng Xếp Hạng" />

      {/* Timeframe Tabs */}
      <Box sx={{ borderBottom: "1px solid #2A2A2A", mb: 2 }}>
        <Tabs
          value={rankTab}
          onChange={(_, val) => setRankTab(val)}
          textColor="inherit"
          sx={{
            minHeight: 36,
            "& .MuiTabs-indicator": {
              backgroundColor: "#E5232F",
              height: 2,
            },
          }}
        >
          {["Hôm nay", "Tuần này", "Mọi thời đại"].map((label) => (
            <Tab
              key={label}
              label={label}
              sx={{
                minHeight: 36,
                py: 0.5,
                px: 2,
                fontSize: "0.8125rem",
                fontWeight: 600,
                color: "#B3B3B3",
                "&.Mui-selected": {
                  color: "#FFFFFF",
                },
              }}
            />
          ))}
        </Tabs>
      </Box>

      {/* Ranking Items */}
      <Stack spacing={1.5}>
        {items.map((item) => (
          <RankItem
            key={item.rank}
            rank={item.rank}
            title={item.title}
            imageUrl={item.image}
            rating={item.rating}
            views={item.views}
            categories={item.categories}
          />
        ))}
      </Stack>
    </aside>
  );
}
