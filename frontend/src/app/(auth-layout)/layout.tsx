import React from "react";
import Image from "next/image";
import { Box, Typography } from "@mui/material";
import { Logo } from "@/components/ui";
import banner from "../../../public/banner.jpg";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: "1fr 1fr", lg: "520px 1fr" },
        backgroundColor: "#000000",
        color: "#FFFFFF",
      }}
    >
      {/* Cột trái: Form xác thực */}
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          minHeight: "100vh",
          maxHeight: { md: "100vh" },
          overflowY: "auto",
          p: { xs: 2.5, sm: 3.5, md: 4 },
          backgroundColor: "#000000",
          zIndex: 1,
        }}
      >
        {/* Header với Logo */}
        <Box sx={{ mb: 2 }}>
          <Logo size="large" />
        </Box>

        {/* Nội dung Form */}
        <Box
          sx={{
            width: "100%",
            maxWidth: 420,
            mx: "auto",
            my: "auto",
            py: 0.5,
          }}
        >
          {children}
        </Box>

        {/* Footer chân trang */}
        <Box
          sx={{
            mt: 3,
            pt: 2,
            borderTop: "1px solid #1F1F1F",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 1.5,
          }}
        >
          <Typography
            sx={{
              fontSize: "0.75rem",
              color: "#6B6B6B",
            }}
          >
            © 2026 AnimeWaifu. All rights reserved.
          </Typography>
          <Typography
            sx={{
              fontSize: "0.75rem",
              color: "#6B6B6B",
            }}
          >
            Nền tảng Anime vietsub chất lượng cao
          </Typography>
        </Box>
      </Box>

      {/* Cột phải: Visual Showcase (Chỉ hiển thị trên desktop/tablet lớn) */}
      <Box
        sx={{
          display: { xs: "none", md: "block" },
          position: "relative",
          overflow: "hidden",
          backgroundColor: "#0A0A0A",
        }}
      >
        <Image
          src={banner}
          alt="AnimeWaifu Visual Banner"
          fill
          priority
          sizes="(min-width: 900px) 50vw, 100vw"
          style={{
            objectFit: "cover",
            objectPosition: "center",
          }}
        />

        {/* Lớp gradient làm dịu và hòa trộn vào nền đen */}
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(90deg, #000000 0%, rgba(0,0,0,0.7) 12%, rgba(0,0,0,0.1) 50%, rgba(0,0,0,0.8) 100%), linear-gradient(180deg, rgba(0,0,0,0.4) 0%, transparent 35%, rgba(0,0,0,0.85) 90%, #000000 100%)",
            pointerEvents: "none",
          }}
        />

        {/* Thẻ thông điệp bên dưới */}
        <Box
          sx={{
            position: "absolute",
            bottom: 48,
            left: 48,
            right: 48,
            maxWidth: 520,
            p: 3.5,
            borderRadius: "8px",
            backgroundColor: "rgba(20, 20, 20, 0.75)",
            backdropFilter: "blur(16px)",
            border: "1px solid rgba(255, 255, 255, 0.08)",
            zIndex: 2,
          }}
        >
          <Box
            sx={{
              display: "inline-block",
              px: 1.25,
              py: 0.5,
              mb: 1.5,
              borderRadius: "4px",
              backgroundColor: "rgba(229, 35, 47, 0.15)",
              border: "1px solid rgba(229, 35, 47, 0.4)",
              color: "#E5232F",
              fontSize: "0.75rem",
              fontWeight: 600,
              letterSpacing: "0.02em",
            }}
          >
            TRẢI NGHIỆM ĐỈNH CAO
          </Box>
          <Typography
            sx={{
              fontFamily: "var(--font-be-vietnam-pro), sans-serif",
              fontSize: "1.375rem",
              fontWeight: 700,
              lineHeight: 1.35,
              color: "#FFFFFF",
              mb: 1,
            }}
          >
            Hàng ngàn bộ Anime hấp dẫn đang chờ đón bạn
          </Typography>
          <Typography
            sx={{
              fontSize: "0.875rem",
              lineHeight: 1.5,
              color: "#B3B3B3",
            }}
          >
            Xem trọn vẹn các tập phim mới nhất với phụ đề chuẩn xác, cập nhật liên tục mỗi tuần cùng AnimeWaifu.
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
