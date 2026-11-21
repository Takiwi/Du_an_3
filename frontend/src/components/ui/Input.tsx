"use client";

import React, { forwardRef } from "react";
import {
  TextField as MuiTextField,
  TextFieldProps as MuiTextFieldProps,
  Typography,
  Box,
} from "@mui/material";

export type InputProps = Omit<MuiTextFieldProps, "variant"> & {
  labelHint?: string;
};

const Input = forwardRef<HTMLDivElement, InputProps>(function Input(
  { label, labelHint, error, helperText, sx, ...props },
  ref
) {
  return (
    <Box sx={{ width: "100%", ...sx }}>
      {label && (
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 0.75,
          }}
        >
          <Typography
            component="label"
            sx={{
              fontSize: "0.875rem",
              fontWeight: 500,
              color: error ? "error.main" : "text.secondary",
              letterSpacing: "-0.01em",
            }}
          >
            {label}
          </Typography>
          {labelHint && (
            <Typography
              sx={{
                fontSize: "0.75rem",
                color: "text.disabled",
              }}
            >
              {labelHint}
            </Typography>
          )}
        </Box>
      )}

      <MuiTextField
        ref={ref}
        fullWidth
        error={error}
        helperText={helperText}
        variant="outlined"
        {...props}
        sx={{
          "& .MuiOutlinedInput-root": {
            backgroundColor: "#141414",
            borderRadius: "6px",
            color: "#FFFFFF",
            fontFamily: "var(--font-inter), sans-serif",
            fontSize: "0.9375rem",
            transition: "border-color 150ms ease, box-shadow 150ms ease",
            "& fieldset": {
              borderColor: "#2A2A2A",
              borderWidth: "1px",
            },
            "&:hover fieldset": {
              borderColor: "#4A4A4A",
            },
            "&.Mui-focused fieldset": {
              borderColor: "#E5232F",
              borderWidth: "1px",
              boxShadow: "0 0 0 2px rgba(229, 35, 47, 0.2)",
            },
            "&.Mui-error fieldset": {
              borderColor: "#FF6B6B",
            },
            "&.Mui-disabled": {
              backgroundColor: "#0D0D0D",
              color: "#6B6B6B",
              "& fieldset": {
                borderColor: "#1F1F1F",
              },
            },
          },
          "& .MuiOutlinedInput-input": {
            padding: "11px 14px",
            "&::placeholder": {
              color: "#6B6B6B",
              opacity: 1,
            },
          },
          "& .MuiFormHelperText-root": {
            marginLeft: 0.5,
            marginTop: 0.75,
            fontSize: "0.75rem",
            color: error ? "#FF6B6B" : "#B3B3B3",
          },
        }}
      />
    </Box>
  );
});

export default Input;
