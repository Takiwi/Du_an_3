"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  Rating,
  Stack,
} from "@mui/material";
import StarIcon from "@mui/icons-material/Star";
import { Button } from "@/components/ui";

interface RatingDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: (score: number) => void;
  initialRating: number | null;
  animeTitle: string;
}

const ratingLabels: Record<number, string> = {
  1: "1★ — Thảm họa",
  2: "2★ — Rất tệ",
  3: "3★ — Tệ",
  4: "4★ — Dưới trung bình",
  5: "5★ — Tạm được",
  6: "6★ — Khá",
  7: "7★ — Hay",
  8: "8★ — Rất hay",
  9: "9★ — Tuyệt vời",
  10: "10★ — Tuyệt tác kinh điển!",
};

export default function RatingDialog({
  open,
  onClose,
  onSave,
  initialRating,
  animeTitle,
}: RatingDialogProps) {
  const [value, setValue] = useState<number | null>(initialRating || 8);
  const [hover, setHover] = useState(-1);

  const currentScore = hover !== -1 ? hover : value || 8;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      slotProps={{
        paper: {
          sx: {
            backgroundColor: "#141414",
            border: "1px solid #2A2A2A",
            borderRadius: "10px",
            color: "#FFFFFF",
            p: 2,
            maxWidth: 420,
            width: "100%",
          },
        },
      }}
    >
      <DialogTitle sx={{ p: 0, mb: 1, fontWeight: 700, fontSize: "1.125rem", color: "#FFFFFF" }}>
        Đánh Giá Phim
      </DialogTitle>

      <DialogContent sx={{ p: 0, my: 2 }}>
        <Typography sx={{ fontSize: "0.875rem", color: "#B3B3B3", mb: 2 }}>
          Bạn cảm nhận thế nào về bộ phim{" "}
          <span style={{ color: "#FFFFFF", fontWeight: 600 }}>{animeTitle}</span>?
        </Typography>

        <Box sx={{ textAlign: "center", py: 2, backgroundColor: "#0A0A0A", borderRadius: "8px", border: "1px solid #1F1F1F" }}>
          {/* 10 Star Rating */}
          <Rating
            name="anime-rating"
            value={value}
            max={10}
            onChange={(_, newValue) => setValue(newValue)}
            onChangeActive={(_, newHover) => setHover(newHover)}
            emptyIcon={<StarIcon style={{ opacity: 0.3, color: "#6B6B6B" }} fontSize="inherit" />}
            sx={{
              fontSize: { xs: "1.5rem", sm: "1.75rem" },
              color: "#F5A623",
            }}
          />

          <Typography
            sx={{
              mt: 1.5,
              fontWeight: 700,
              fontSize: "0.9375rem",
              color: currentScore >= 8 ? "#2ECC71" : currentScore >= 5 ? "#F5A623" : "#FF6B6B",
            }}
          >
            {ratingLabels[currentScore] || "Chọn số sao đánh giá"}
          </Typography>
        </Box>
      </DialogContent>

      <DialogActions sx={{ p: 0, gap: 1 }}>
        <Button variant="outline" size="small" onClick={onClose}>
          Hủy bỏ
        </Button>
        <Button
          variant="primary"
          size="small"
          onClick={() => {
            if (value) onSave(value);
          }}
        >
          Xác nhận đánh giá
        </Button>
      </DialogActions>
    </Dialog>
  );
}
