import { Box } from "@mui/material";
import React from "react";

export type BadgeVariant = "primary" | "surface" | "success" | "warning" | "outline";

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  size?: "small" | "medium";
}

export default function Badge({
  children,
  variant = "surface",
  size = "small",
}: BadgeProps) {
  const isSmall = size === "small";

  const getVariantStyles = () => {
    switch (variant) {
      case "primary":
        return {
          backgroundColor: "#E5232F",
          color: "#FFFFFF",
          border: "none",
        };
      case "success":
        return {
          backgroundColor: "rgba(46, 204, 113, 0.15)",
          color: "#2ECC71",
          border: "1px solid rgba(46, 204, 113, 0.3)",
        };
      case "warning":
        return {
          backgroundColor: "rgba(245, 166, 35, 0.15)",
          color: "#F5A623",
          border: "1px solid rgba(245, 166, 35, 0.3)",
        };
      case "outline":
        return {
          backgroundColor: "transparent",
          color: "#B3B3B3",
          border: "1px solid #2A2A2A",
        };
      case "surface":
      default:
        return {
          backgroundColor: "#1F1F1F",
          color: "#B3B3B3",
          border: "1px solid #2A2A2A",
        };
    }
  };

  return (
    <Box
      component="span"
      sx={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: "4px",
        px: isSmall ? "6px" : "8px",
        py: isSmall ? "2px" : "3px",
        fontSize: isSmall ? "0.75rem" : "0.8125rem",
        lineHeight: 1.2,
        fontWeight: 500,
        fontFamily: "var(--font-inter), sans-serif",
        whiteSpace: "nowrap",
        ...getVariantStyles(),
      }}
    >
      {children}
    </Box>
  );
}
