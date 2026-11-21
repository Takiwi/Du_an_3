import { Box, Stack, Typography } from "@mui/material";
import React from "react";

interface SectionHeaderProps {
  title: string;
  action?: React.ReactNode;
}

export default function SectionHeader({ title, action }: SectionHeaderProps) {
  return (
    <Stack
      direction="row"
      sx={{
        alignItems: "center",
        justifyContent: "space-between",
        mb: 2,
        mt: 1,
      }}
    >
      <Typography
        variant="h3"
        component="h2"
        sx={{
          color: "#FFFFFF",
          fontWeight: 700,
          fontSize: { xs: "1.25rem", sm: "1.5rem" },
          position: "relative",
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          "&::before": {
            content: '""',
            display: "inline-block",
            width: "4px",
            height: "1.2em",
            backgroundColor: "#E5232F",
            borderRadius: "2px",
          },
        }}
      >
        {title}
      </Typography>
      {action && <Box>{action}</Box>}
    </Stack>
  );
}
