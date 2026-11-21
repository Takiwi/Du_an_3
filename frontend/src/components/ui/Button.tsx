import { Button as MuiButton, ButtonProps as MuiButtonProps } from "@mui/material";
import React from "react";

export type CustomButtonVariant = "primary" | "secondary" | "outline" | "ghost";

export interface ButtonProps extends Omit<MuiButtonProps, "variant"> {
  variant?: CustomButtonVariant;
}

export default function Button({
  children,
  variant = "primary",
  sx,
  ...props
}: ButtonProps) {
  const getStyles = () => {
    switch (variant) {
      case "secondary":
        return {
          backgroundColor: "#1F1F1F",
          color: "#FFFFFF",
          border: "1px solid #2A2A2A",
          "&:hover": {
            backgroundColor: "#2A2A2A",
            borderColor: "#3A3A3A",
          },
        };
      case "outline":
        return {
          backgroundColor: "transparent",
          color: "#FFFFFF",
          border: "1px solid #2A2A2A",
          "&:hover": {
            backgroundColor: "#1F1F1F",
            borderColor: "#B3B3B3",
          },
        };
      case "ghost":
        return {
          backgroundColor: "transparent",
          color: "#B3B3B3",
          border: "none",
          "&:hover": {
            backgroundColor: "#1F1F1F",
            color: "#FFFFFF",
          },
        };
      case "primary":
      default:
        return {
          backgroundColor: "#E5232F",
          color: "#FFFFFF",
          border: "none",
          "&:hover": {
            backgroundColor: "#C41E29",
          },
        };
    }
  };

  return (
    <MuiButton
      disableElevation
      sx={{
        borderRadius: "6px",
        fontWeight: 600,
        textTransform: "none",
        fontFamily: "var(--font-inter), sans-serif",
        transition: "background-color 180ms ease, border-color 180ms ease, transform 180ms ease",
        ...getStyles(),
        ...sx,
      }}
      {...props}
    >
      {children}
    </MuiButton>
  );
}
