"use client";

import React from "react";
import Link from "next/link";
import { Controller } from "react-hook-form";
import {
  Box,
  Stack,
  Typography,
  IconButton,
  InputAdornment,
  CircularProgress,
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { Button, Input, useNotify } from "@/components/ui";
import { useLogin } from "../hooks/useLogin";

export default function LoginForm() {
  const notify = useNotify();
  const { form, isPending, showPassword, toggleShowPassword, onSubmit } = useLogin();
  const { control, formState: { errors } } = form;

  return (
    <Box component="section" sx={{ width: "100%" }}>
      {/* Tiêu đề & Giới thiệu */}
      <Box sx={{ mb: 3 }}>
        <Typography
          variant="h2"
          component="h1"
          sx={{
            fontSize: { xs: "1.5rem", sm: "1.75rem" },
            fontWeight: 700,
            color: "#FFFFFF",
            letterSpacing: "-0.02em",
            mb: 0.75,
          }}
        >
          Chào mừng trở lại
        </Typography>
        <Typography
          sx={{
            fontSize: "0.875rem",
            color: "#B3B3B3",
            lineHeight: 1.5,
          }}
        >
          Đăng nhập tài khoản AnimeWaifu để tiếp tục xem phim và lưu tập yêu thích
        </Typography>
      </Box>

      {/* Form đăng nhập */}
      <Box component="form" onSubmit={onSubmit} noValidate>
        <Stack spacing={2.25}>
          {/* Địa chỉ Email */}
          <Controller
            name="email"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                type="email"
                label="Địa chỉ email"
                placeholder="name@example.com"
                disabled={isPending}
                error={!!errors.email}
                helperText={errors.email?.message}
                autoComplete="email"
              />
            )}
          />

          {/* Mật khẩu */}
          <Controller
            name="password"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                type={showPassword ? "text" : "password"}
                label="Mật khẩu"
                placeholder="Nhập mật khẩu của bạn"
                disabled={isPending}
                error={!!errors.password}
                helperText={errors.password?.message}
                autoComplete="current-password"
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                          onClick={toggleShowPassword}
                          edge="end"
                          tabIndex={-1}
                          sx={{
                            color: "#B3B3B3",
                            "&:hover": { color: "#FFFFFF" },
                          }}
                        >
                          {showPassword ? (
                            <VisibilityOff fontSize="small" />
                          ) : (
                            <Visibility fontSize="small" />
                          )}
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
              />
            )}
          />

          {/* Quên mật khẩu link */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "flex-end",
              alignItems: "center",
              mt: -0.5,
            }}
          >
            <Typography
              component="button"
              type="button"
              onClick={() => notify.info("Chức năng đặt lại mật khẩu đang được phát triển.")}
              sx={{
                background: "none",
                border: "none",
                p: 0,
                cursor: "pointer",
                fontSize: "0.8125rem",
                color: "#B3B3B3",
                transition: "color 150ms ease",
                "&:hover": {
                  color: "#E5232F",
                },
              }}
            >
              Quên mật khẩu?
            </Typography>
          </Box>

          {/* Nút Đăng nhập */}
          <Box sx={{ pt: 0.5 }}>
            <Button
              type="submit"
              variant="primary"
              fullWidth
              disabled={isPending}
              sx={{
                py: 1.25,
                fontSize: "0.9375rem",
                fontWeight: 600,
                letterSpacing: "-0.01em",
              }}
            >
              {isPending ? (
                <Stack
                  direction="row"
                  spacing={1}
                  sx={{ alignItems: "center", justifyContent: "center" }}
                >
                  <CircularProgress size={18} color="inherit" />
                  <span>Đang đăng nhập...</span>
                </Stack>
              ) : (
                "Đăng nhập"
              )}
            </Button>
          </Box>
        </Stack>
      </Box>

      {/* Chuyển hướng Đăng ký */}
      <Box sx={{ mt: 3, textAlign: "center" }}>
        <Box
          sx={{
            pt: 2.5,
            borderTop: "1px solid #1F1F1F",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 1,
          }}
        >
          <Typography sx={{ fontSize: "0.875rem", color: "#B3B3B3" }}>
            Chưa có tài khoản?
          </Typography>
          <Link
            href="/register"
            style={{
              color: "#E5232F",
              fontSize: "0.875rem",
              fontWeight: 600,
              textDecoration: "none",
            }}
          >
            Đăng ký ngay
          </Link>
        </Box>
      </Box>
    </Box>
  );
}
