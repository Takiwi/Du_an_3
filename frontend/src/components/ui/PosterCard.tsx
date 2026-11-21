import { Box, Typography } from "@mui/material";
import Image from "next/image";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import Badge from "./Badge";

interface PosterCardProps {
  id?: string;
  title: string;
  imageUrl: string;
  episodeBadge?: string;
  subBadge?: string;
  rating?: number | string;
  year?: string | number;
  compact?: boolean;
}

export default function PosterCard({
  title,
  imageUrl,
  episodeBadge = "Tập 12",
  subBadge = "Vietsub",
  rating = "8.6",
  year = "2026",
  compact = false,
}: PosterCardProps) {
  return (
    <Box
      sx={{
        width: "100%",
        cursor: "pointer",
        position: "relative",
        transition: "transform 180ms ease",
        "&:hover": {
          transform: "translateY(-4px)",
          "& .poster-image": {
            filter: "brightness(0.85)",
          },
          "& .play-overlay": {
            opacity: 1,
            transform: "translate(-50%, -50%) scale(1)",
          },
        },
      }}
    >
      {/* 2:3 Aspect Ratio Container (Matching S3 300x450 specs) */}
      <Box
        sx={{
          position: "relative",
          width: "100%",
          paddingTop: "150%", // 2:3 Aspect Ratio (450/300 = 150%)
          borderRadius: "6px",
          overflow: "hidden",
          backgroundColor: "#141414",
          border: "1px solid #2A2A2A",
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.4)",
        }}
      >
        <Image
          src={imageUrl}
          alt={title}
          fill
          sizes="(max-width: 600px) 50vw, (max-width: 900px) 33vw, 250px"
          className="poster-image"
          style={{
            objectFit: "cover",
            transition: "filter 180ms ease",
          }}
        />

        {/* Top badges */}
        <Box
          sx={{
            position: "absolute",
            top: 6,
            left: 6,
            display: "flex",
            gap: 0.5,
            zIndex: 2,
          }}
        >
          {episodeBadge && (
            <Badge variant="primary" size="small">
              {episodeBadge}
            </Badge>
          )}
          {subBadge && (
            <Badge variant="surface" size="small">
              {subBadge}
            </Badge>
          )}
        </Box>

        {/* Play Icon Overlay on Hover */}
        <Box
          className="play-overlay"
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%) scale(0.8)",
            opacity: 0,
            transition: "opacity 180ms ease, transform 180ms ease",
            width: compact ? 38 : 46,
            height: compact ? 38 : 46,
            borderRadius: "50%",
            backgroundColor: "#E5232F",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 4px 14px rgba(229, 35, 47, 0.5)",
            zIndex: 3,
          }}
        >
          <PlayArrowIcon sx={{ color: "#FFFFFF", fontSize: compact ? "1.5rem" : "1.85rem" }} />
        </Box>

        {/* Bottom subtle gradient for rating */}
        <Box
          sx={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: "36px",
            background: "linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 100%)",
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            px: 1,
            pb: 0.5,
            zIndex: 2,
          }}
        >
          <Typography sx={{ fontSize: "0.6875rem", color: "#F5A623", fontWeight: 600 }}>
            ★ {rating}
          </Typography>
          <Typography sx={{ fontSize: "0.6875rem", color: "#B3B3B3" }}>
            {year}
          </Typography>
        </Box>
      </Box>

      {/* Title Below Card */}
      <Typography
        sx={{
          mt: 0.75,
          fontSize: compact ? "0.8125rem" : "0.875rem",
          fontWeight: 600,
          color: "#FFFFFF",
          lineHeight: 1.3,
          overflow: "hidden",
          textOverflow: "ellipsis",
          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical",
          "&:hover": {
            color: "#E5232F",
          },
        }}
      >
        {title}
      </Typography>
    </Box>
  );
}
