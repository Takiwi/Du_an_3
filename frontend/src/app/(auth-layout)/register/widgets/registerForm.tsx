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
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import { Button, Input } from "@/components/ui";
import { useRegister } from "../hooks/useRegister";

export default function RegisterForm() {
  const {
    form,
    isPending,
    showPassword,
    showConfirmPassword,
    toggleShowPassword,
    toggleShowConfirmPassword,
    passwordCriteria,
    onSubmit,
  } = useRegister();

  const {
    control,
    formState: { errors },
  } = form;

  const criteriaList = [
    { label: "Từ 8 đến 64 ký tự", valid: passwordCriteria.reqLength },
    {
      label: "Chứa ít nhất 1 chữ in hoa (A-Z) & 1 chữ thường (a-z)",
      valid: passwordCriteria.reqUpper && passwordCriteria.reqLower,
    },
    { label: "Chứa ít nhất 1 chữ số (0-9)", valid: passwordCriteria.reqNumber },
    {
      label: "Chứa ít nhất 1 ký tự đặc biệt (@$!%*?&)",
      valid: passwordCriteria.reqSpecial,
    },
  ];

  return (
    <Box component="section" sx={{ width: "100%" }}>
      {/* Tiêu đề & Giới thiệu */}
      <Box sx={{ mb: 2 }}>
        <Typography
          variant="h2"
          component="h1"
          sx={{
            fontSize: { xs: "1.375rem", sm: "1.625rem" },
            fontWeight: 700,
            color: "#FFFFFF",
            letterSpacing: "-0.02em",
            mb: 0.5,
          }}
        >
          Tạo tài khoản mới
        </Typography>
        <Typography
          sx={{
            fontSize: "0.8125rem",
            color: "#B3B3B3",
            lineHeight: 1.4,
          }}
        >
          Tham gia AnimeWaifu để xem anime vietsub chất lượng cao và lưu danh sách yêu thích
        </Typography>
      </Box>

      {/* Form đăng ký */}
      <Box component="form" onSubmit={onSubmit} noValidate>
        <Stack spacing={1.5}>
          {/* Tên người dùng */}
          <Controller
            name="username"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                label="Tên người dùng"
                labelHint="3-30 ký tự chữ & số"
                placeholder="Ví dụ: luffy2026"
                disabled={isPending}
                error={!!errors.username}
                helperText={errors.username?.message}
                autoComplete="username"
              />
            )}
          />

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
                placeholder="Ví dụ: AnimeWaifu@2026"
                disabled={isPending}
                error={!!errors.password}
                helperText={errors.password?.message}
                autoComplete="new-password"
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

          {/* Danh sách yêu cầu bảo mật mật khẩu theo Password.vo.ts */}
          <Box
            sx={{
              p: 1.25,
              borderRadius: "6px",
              backgroundColor: "#141414",
              border: "1px solid #1F1F1F",
            }}
          >
            <Typography
              sx={{
                fontSize: "0.75rem",
                fontWeight: 600,
                color: "#B3B3B3",
                mb: 0.75,
              }}
            >
              Yêu cầu mật khẩu an toàn:
            </Typography>
            <Stack spacing={0.4}>
              {criteriaList.map((item, idx) => (
                <Box
                  key={idx}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 0.75,
                  }}
                >
                  {item.valid ? (
                    <CheckCircleOutlinedIcon sx={{ fontSize: 14, color: "#2ECC71" }} />
                  ) : (
                    <RadioButtonUncheckedIcon sx={{ fontSize: 14, color: "#6B6B6B" }} />
                  )}
                  <Typography
                    sx={{
                      fontSize: "0.75rem",
                      color: item.valid ? "#2ECC71" : "#6B6B6B",
                      fontWeight: item.valid ? 500 : 400,
                      transition: "color 150ms ease",
                    }}
                  >
                    {item.label}
                  </Typography>
                </Box>
              ))}
            </Stack>
          </Box>

          {/* Xác nhận mật khẩu */}
          <Controller
            name="confirmPassword"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                type={showConfirmPassword ? "text" : "password"}
                label="Xác nhận mật khẩu"
                placeholder="Nhập lại mật khẩu phía trên"
                disabled={isPending}
                error={!!errors.confirmPassword}
                helperText={errors.confirmPassword?.message}
                autoComplete="new-password"
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label={
                            showConfirmPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"
                          }
                          onClick={toggleShowConfirmPassword}
                          edge="end"
                          tabIndex={-1}
                          sx={{
                            color: "#B3B3B3",
                            "&:hover": { color: "#FFFFFF" },
                          }}
                        >
                          {showConfirmPassword ? (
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

          {/* Nút Đăng ký */}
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
                  <span>Đang xử lý đăng ký...</span>
                </Stack>
              ) : (
                "Đăng ký tài khoản"
              )}
            </Button>
          </Box>
        </Stack>
      </Box>

      {/* Điều khoản & Chuyển hướng Đăng nhập */}
      <Box sx={{ mt: 2, textAlign: "center" }}>
        <Typography
          sx={{
            fontSize: "0.75rem",
            color: "#6B6B6B",
            lineHeight: 1.4,
            mb: 2,
          }}
        >
          Bằng việc đăng ký, bạn đồng ý với Điều khoản sử dụng và Chính sách bảo mật của AnimeWaifu.
        </Typography>

        <Box
          sx={{
            pt: 2,
            borderTop: "1px solid #1F1F1F",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 1,
          }}
        >
          <Typography sx={{ fontSize: "0.875rem", color: "#B3B3B3" }}>
            Đã có tài khoản?
          </Typography>
          <Link
            href="/login"
            style={{
              color: "#E5232F",
              fontSize: "0.875rem",
              fontWeight: 600,
              textDecoration: "none",
            }}
          >
            Đăng nhập ngay
          </Link>
        </Box>
      </Box>
    </Box>
  );
}
