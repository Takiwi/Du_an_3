"use client";

import { AppRouterCacheProvider } from "@mui/material-nextjs/v15-appRouter";
import { ThemeProvider, styled } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import theme from "../themes/theme";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MaterialDesignContent, SnackbarProvider } from "notistack";
import { useState } from "react";
import { AuthProvider } from "@/libs/context/auth.context";

const StyledMaterialDesignContent = styled(MaterialDesignContent)(() => ({
  "&.notistack-MuiContent": {
    backgroundColor: "#141414",
    border: "1px solid #2A2A2A",
    borderRadius: "6px",
    fontFamily: "var(--font-inter), sans-serif",
    fontSize: "0.875rem",
    boxShadow: "0 8px 24px rgba(0, 0, 0, 0.6)",
  },
  "&.notistack-MuiContent-success": {
    backgroundColor: "#141414",
    border: "1px solid rgba(46, 204, 113, 0.4)",
    color: "#2ECC71 !important",
    "& #notistack-snackbar": {
      color: "#2ECC71 !important",
      fontWeight: 500,
    },
    "& svg": {
      color: "#2ECC71 !important",
    },
  },
  "&.notistack-MuiContent-error": {
    backgroundColor: "#141414",
    border: "1px solid rgba(255, 107, 107, 0.4)",
    color: "#FF6B6B !important",
    "& #notistack-snackbar": {
      color: "#FF6B6B !important",
      fontWeight: 500,
    },
    "& svg": {
      color: "#FF6B6B !important",
    },
  },
  "&.notistack-MuiContent-warning": {
    backgroundColor: "#141414",
    border: "1px solid rgba(245, 166, 35, 0.4)",
    color: "#F5A623 !important",
    "& #notistack-snackbar": {
      color: "#F5A623 !important",
      fontWeight: 500,
    },
    "& svg": {
      color: "#F5A623 !important",
    },
  },
  "&.notistack-MuiContent-info": {
    backgroundColor: "#141414",
    border: "1px solid rgba(77, 163, 255, 0.4)",
    color: "#4DA3FF !important",
    "& #notistack-snackbar": {
      color: "#4DA3FF !important",
      fontWeight: 500,
    },
    "& svg": {
      color: "#4DA3FF !important",
    },
  },
}));

export default function ThemeRegistry({
  children,
}: {
  children: React.ReactNode;
}) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            retry: 1,
            refetchOnWindowFocus: true,
          },
        },
      }),
  );

  return (
    <AppRouterCacheProvider>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <SnackbarProvider
          Components={{
            success: StyledMaterialDesignContent,
            error: StyledMaterialDesignContent,
            warning: StyledMaterialDesignContent,
            info: StyledMaterialDesignContent,
            default: StyledMaterialDesignContent,
          }}
          maxSnack={3}
          autoHideDuration={4000}
          anchorOrigin={{
            vertical: "bottom",
            horizontal: "right",
          }}
        >
          <QueryClientProvider client={queryClient}>
            <AuthProvider>
              {children}
            </AuthProvider>
          </QueryClientProvider>
        </SnackbarProvider>
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
}
