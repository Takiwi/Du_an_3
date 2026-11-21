import { createTheme } from "@mui/material/styles";

declare module "@mui/material/styles" {
  interface Palette {
    surface: {
      elevated: string;
      border: string;
    };
  }
  interface PaletteOptions {
    surface?: {
      elevated: string;
      border: string;
    };
  }
}

const theme = createTheme({
  palette: {
    mode: "dark",
    background: {
      default: "#000000",
      paper: "#141414",
    },
    surface: {
      elevated: "#1F1F1F",
      border: "#2A2A2A",
    },
    divider: "#2A2A2A",
    text: {
      primary: "#FFFFFF",
      secondary: "#B3B3B3",
      disabled: "#6B6B6B",
    },
    primary: {
      main: "#E5232F",
      dark: "#C41E29",
      contrastText: "#FFFFFF",
    },
    success: {
      main: "#2ECC71",
      contrastText: "#FFFFFF",
    },
    warning: {
      main: "#F5A623",
      contrastText: "#FFFFFF",
    },
    error: {
      main: "#FF6B6B",
      contrastText: "#FFFFFF",
    },
    info: {
      main: "#4DA3FF",
      contrastText: "#FFFFFF",
    },
  },
  typography: {
    fontFamily: "var(--font-inter), sans-serif",
    h1: {
      fontFamily: "var(--font-be-vietnam-pro), sans-serif",
      fontWeight: 700,
      fontSize: "2.75rem", // 44px
      lineHeight: 1.2,
      letterSpacing: "-0.02em",
    },
    h2: {
      fontFamily: "var(--font-be-vietnam-pro), sans-serif",
      fontWeight: 700,
      fontSize: "2rem", // 32px
      lineHeight: 1.25,
      letterSpacing: "-0.01em",
    },
    h3: {
      fontFamily: "var(--font-be-vietnam-pro), sans-serif",
      fontWeight: 600,
      fontSize: "1.5rem", // 24px
      lineHeight: 1.3,
    },
    h4: {
      fontFamily: "var(--font-be-vietnam-pro), sans-serif",
      fontWeight: 600,
      fontSize: "1.25rem", // 20px
      lineHeight: 1.35,
    },
    h5: {
      fontFamily: "var(--font-be-vietnam-pro), sans-serif",
      fontWeight: 600,
      fontSize: "1rem", // 16px
      lineHeight: 1.4,
    },
    h6: {
      fontFamily: "var(--font-be-vietnam-pro), sans-serif",
      fontWeight: 600,
      fontSize: "0.875rem", // 14px
      lineHeight: 1.4,
    },
    body1: {
      fontSize: "1rem", // 16px
      lineHeight: 1.5,
    },
    body2: {
      fontSize: "0.875rem", // 14px
      lineHeight: 1.5,
    },
    caption: {
      fontSize: "0.75rem", // 12px
      lineHeight: 1.4,
    },
    button: {
      textTransform: "none",
      fontWeight: 600,
      fontFamily: "var(--font-inter), sans-serif",
    },
  },
  shape: {
    borderRadius: 6,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: "#000000",
          color: "#FFFFFF",
          overflowX: "clip",
        },
        html: {
          overflowX: "clip",
        },
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          borderRadius: 6,
          fontWeight: 600,
          textTransform: "none",
          padding: "8px 18px",
          transition: "background-color 180ms ease, border-color 180ms ease, color 180ms ease, transform 180ms ease",
          "&:focus-visible": {
            outline: "2px solid #FFFFFF",
            outlineOffset: "2px",
          },
        },
        contained: {
          backgroundColor: "#E5232F",
          color: "#FFFFFF",
          "&:hover": {
            backgroundColor: "#C41E29",
          },
        },
        outlined: {
          borderColor: "#E5232F",
          color: "#E5232F",
          "&:hover": {
            backgroundColor: "rgba(229, 35, 47, 0.08)",
            borderColor: "#C41E29",
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          backgroundColor: "#141414",
          border: "1px solid #2A2A2A",
          backgroundImage: "none",
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          backgroundColor: "#141414",
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: "#2A2A2A",
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "#B3B3B3",
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: "#E5232F",
            borderWidth: "1px",
          },
        },
      },
    },
  },
});

export default theme;
