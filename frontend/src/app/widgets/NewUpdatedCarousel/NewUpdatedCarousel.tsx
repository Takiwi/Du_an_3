"use client";

import React from "react";
import Link from "next/link";
import { Box, IconButton, Stack } from "@mui/material";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import useEmblaCarousel from "embla-carousel-react";
import { PosterCard, SectionHeader } from "@/components/ui";
import { UIAnimeCardItem } from "@/libs/utils/anime-mapper.util";

interface NewUpdatedCarouselProps {
  items: UIAnimeCardItem[];
}

export default function NewUpdatedCarousel({ items }: NewUpdatedCarouselProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    slidesToScroll: 1,
    containScroll: "trimSnaps",
  });

  const scrollPrev = () => emblaApi && emblaApi.scrollPrev();
  const scrollNext = () => emblaApi && emblaApi.scrollNext();

  return (
    <Box component="section" sx={{ mb: 6 }}>
      <SectionHeader
        title="Mới Cập Nhật Hôm Nay"
        action={
          <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
            <IconButton
              size="small"
              onClick={scrollPrev}
              aria-label="Xem anime trước"
              sx={{
                backgroundColor: "#1F1F1F",
                border: "1px solid #2A2A2A",
                color: "#FFFFFF",
                "&:hover": { backgroundColor: "#2A2A2A" },
              }}
            >
              <ArrowBackIosNewIcon sx={{ fontSize: "0.875rem" }} />
            </IconButton>
            <IconButton
              size="small"
              onClick={scrollNext}
              aria-label="Xem anime tiếp theo"
              sx={{
                backgroundColor: "#1F1F1F",
                border: "1px solid #2A2A2A",
                color: "#FFFFFF",
                "&:hover": { backgroundColor: "#2A2A2A" },
              }}
            >
              <ArrowForwardIosIcon sx={{ fontSize: "0.875rem" }} />
            </IconButton>
          </Stack>
        }
      />

      {/* Embla Carousel Viewport */}
      <Box ref={emblaRef} sx={{ overflow: "hidden" }}>
        <Box sx={{ display: "flex", gap: 2, py: 1 }}>
          {items.map((anime) => (
            <Box
              key={anime.id}
              sx={{
                flex: {
                  xs: "0 0 45%",
                  sm: "0 0 28%",
                  md: "0 0 19%",
                  lg: "0 0 15.5%",
                },
                minWidth: 0,
              }}
            >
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
                />
              </Link>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
}
