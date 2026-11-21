"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Box, Stack, TextField, Typography, Avatar } from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import { Button, CommentItem, SectionHeader, useNotify } from "@/components/ui";
import { useAuth } from "@/libs/context/auth.context";
import { CommentData } from "../../data/home.data";

interface CommentSectionProps {
  initialComments: CommentData[];
}

export default function CommentSection({ initialComments }: CommentSectionProps) {
  const notify = useNotify();
  const { user, isAuthenticated } = useAuth();
  const [comments, setComments] = useState<CommentData[]>(initialComments);
  const [commentText, setCommentText] = useState("");

  const handleSendComment = () => {
    if (!isAuthenticated) {
      notify.warning("Vui lòng đăng nhập để gửi bình luận!");
      return;
    }

    if (!commentText.trim()) {
      notify.warning("Vui lòng nhập nội dung bình luận!");
      return;
    }

    const newComment: CommentData = {
      id: `c-${Date.now()}`,
      authorName: user?.username || "Thành viên AnimeWaifu",
      createdAt: "Vừa xong",
      content: commentText.trim(),
      likesCount: 0,
      repliesCount: 0,
    };

    setComments([newComment, ...comments]);
    setCommentText("");
    notify.success("Đã đăng bình luận thành công!");
  };

  return (
    <Box
      component="section"
      sx={{
        mb: 6,
        p: 3,
        backgroundColor: "#141414",
        borderRadius: "8px",
        border: "1px solid #2A2A2A",
      }}
    >
      <SectionHeader title={`Bình luận (${comments.length + 139})`} />

      {/* User Status Bar in Comment Section */}
      {isAuthenticated && user ? (
        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", mb: 2 }}>
          <Avatar
            src={user.avatarUrl}
            sx={{ width: 32, height: 32, border: "1px solid #E5232F" }}
          >
            {user.username.charAt(0)}
          </Avatar>
          <Typography sx={{ fontSize: "0.875rem", color: "#FFFFFF", fontWeight: 600 }}>
            Bình luận với tư cách: <span style={{ color: "#E5232F" }}>{user.username}</span>
          </Typography>
        </Stack>
      ) : (
        <Box
          sx={{
            mb: 2.5,
            p: 1.5,
            borderRadius: "6px",
            backgroundColor: "#1F1F1F",
            border: "1px solid #2A2A2A",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 1,
          }}
        >
          <Typography sx={{ fontSize: "0.875rem", color: "#B3B3B3" }}>
            Bạn đang xem ở chế độ Khách. Đăng nhập để gửi bình luận và tương tác cùng cộng đồng.
          </Typography>
          <Link href="/login" style={{ textDecoration: "none" }}>
            <Button variant="primary" size="small" sx={{ height: 32, px: 2 }}>
              Đăng nhập ngay
            </Button>
          </Link>
        </Box>
      )}

      {/* Comment Input Box */}
      <Stack direction="row" spacing={2} sx={{ mb: 3 }}>
        <TextField
          fullWidth
          multiline
          rows={2}
          placeholder={
            isAuthenticated
              ? "Chia sẻ cảm nghĩ của bạn về tập phim này..."
              : "Đăng nhập để chia sẻ cảm nghĩ của bạn..."
          }
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          disabled={!isAuthenticated}
          sx={{
            "& .MuiOutlinedInput-root": {
              backgroundColor: "#000000",
            },
          }}
        />
        <Button
          variant="primary"
          endIcon={<SendIcon />}
          sx={{ alignSelf: "flex-end", height: 42 }}
          onClick={handleSendComment}
          disabled={!isAuthenticated}
        >
          Gửi
        </Button>
      </Stack>

      {/* Comment Items List với Nested Replies */}
      <Stack spacing={1}>
        {comments.map((comment) => (
          <CommentItem
            key={comment.id}
            id={comment.id}
            authorName={comment.authorName}
            createdAt={comment.createdAt}
            content={comment.content}
            likesCount={comment.likesCount}
            repliesCount={comment.repliesCount}
            onReply={() => {
              if (!isAuthenticated) {
                notify.warning("Vui lòng đăng nhập để phản hồi bình luận!");
                return;
              }
              notify.info(`Mở khung trả lời cho bình luận của ${comment.authorName}`);
            }}
            replies={comment.replies}
          />
        ))}
      </Stack>

      {/* Load more button (theo Todo 4.1: Phân trang bình luận) */}
      <Box sx={{ textAlign: "center", mt: 3 }}>
        <Button
          variant="secondary"
          size="small"
          onClick={() => notify.info("Đang tải thêm bình luận từ máy chủ...")}
        >
          Tải thêm bình luận
        </Button>
      </Box>
    </Box>
  );
}
