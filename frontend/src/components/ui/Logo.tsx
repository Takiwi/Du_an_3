import { Box, Typography } from "@mui/material";
import Link from "next/link";

export default function Logo({ size = "medium" }: { size?: "small" | "medium" | "large" }) {
  const fontSize = size === "small" ? "1.25rem" : size === "large" ? "2rem" : "1.5rem";

  return (
    <Link href="/" style={{ textDecoration: "none", display: "inline-flex", alignItems: "center" }}>
      <Box
        component="span"
        sx={{
          fontFamily: "var(--font-be-vietnam-pro), sans-serif",
          fontWeight: 700,
          fontSize,
          letterSpacing: "-0.02em",
          color: "#FFFFFF",
          userSelect: "none",
        }}
      >
        Anime<Box component="span" sx={{ color: "#E5232F" }}>Waifu</Box>
      </Box>
    </Link>
  );
}
