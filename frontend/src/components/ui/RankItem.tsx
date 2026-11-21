import { Box, Stack, Typography } from "@mui/material";
import Image from "next/image";

interface RankItemProps {
  rank: number;
  title: string;
  imageUrl: string;
  rating: number | string;
  views: string;
  categories?: string[];
}

export default function RankItem({
  rank,
  title,
  imageUrl,
  rating,
  views,
  categories = [],
}: RankItemProps) {
  const isTop3 = rank <= 3;

  return (
    <Stack
      direction="row"
      spacing={1.5}
      sx={{
        alignItems: "center",
        py: 1,
        px: 1.5,
        borderRadius: "8px",
        backgroundColor: "#141414",
        border: "1px solid #2A2A2A",
        transition: "background-color 150ms ease, border-color 150ms ease",
        cursor: "pointer",
        "&:hover": {
          backgroundColor: "#1F1F1F",
          borderColor: "#3A3A3A",
        },
      }}
    >
      {/* Rank Number */}
      <Typography
        sx={{
          fontFamily: "var(--font-be-vietnam-pro), sans-serif",
          fontSize: isTop3 ? "1.5rem" : "1.25rem",
          fontWeight: 700,
          width: 32,
          textAlign: "center",
          color: isTop3 ? "#E5232F" : "#6B6B6B",
        }}
      >
        {String(rank).padStart(2, "0")}
      </Typography>

      {/* Thumbnail */}
      <Box
        sx={{
          position: "relative",
          width: 46,
          height: 64, // 2:3 ratio
          flexShrink: 0,
          borderRadius: "4px",
          overflow: "hidden",
          border: "1px solid #2A2A2A",
        }}
      >
        <Image
          src={imageUrl}
          alt={title}
          fill
          sizes="46px"
          style={{ objectFit: "cover" }}
        />
      </Box>

      {/* Info */}
      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <Typography
          sx={{
            fontSize: "0.875rem",
            fontWeight: 600,
            color: "#FFFFFF",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {title}
        </Typography>

        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", mt: 0.5 }}>
          <Typography sx={{ fontSize: "0.75rem", color: "#F5A623", fontWeight: 600 }}>
            ★ {rating}
          </Typography>
          <Typography sx={{ fontSize: "0.75rem", color: "#B3B3B3" }}>
            {views} lượt xem
          </Typography>
          {categories.length > 0 && (
            <Typography sx={{ fontSize: "0.75rem", color: "#6B6B6B" }}>
              • {categories[0]}
            </Typography>
          )}
        </Stack>
      </Box>
    </Stack>
  );
}
