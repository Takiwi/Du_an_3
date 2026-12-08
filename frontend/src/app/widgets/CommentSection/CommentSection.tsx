"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Avatar, Box, CircularProgress, Stack, TextField, Typography } from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import { useQueryClient } from "@tanstack/react-query";
import { Button, CommentItem, SectionHeader, useNotify } from "@/components/ui";
import { useAuth } from "@/libs/context/auth.context";
import {
  getCommentControllerGetRootCommentQueryKey,
  useCommentControllerCreateComment,
  useCommentControllerGetRootComment,
} from "@/generated/user/comment/comment";
import { formatTimeAgo, resolveMediaUrl } from "@/libs/utils/anime-mapper.util";
import { parseApiError } from "@/libs/utils/api-error.util";
import type { CreateCommentDtoReplyToCommentId } from "@/generated/user/model";

interface CommentSectionProps {
  episodeId?: string;
}

export default function CommentSection({ episodeId }: CommentSectionProps) {
  const notify = useNotify();
  const queryClient = useQueryClient();
  const { user, isAuthenticated } = useAuth();
  const [commentText, setCommentText] = useState("");
  const [replyToId, setReplyToId] = useState<string | null>(null);
  const [replyToName, setReplyToName] = useState<string>("");
  const [limit, setLimit] = useState<number>(20);

  const { data: commentsRes, isLoading } = useCommentControllerGetRootComment(
    episodeId || "",
    { limit, sort: "newest" },
    { query: { enabled: Boolean(episodeId) } }
  );

  const { mutate: createComment, isPending: isPosting } =
    useCommentControllerCreateComment({
      mutation: {
        onSuccess: () => {
          if (episodeId) {
            queryClient.invalidateQueries({
              queryKey: getCommentControllerGetRootCommentQueryKey(episodeId),
            });
          }
          setCommentText("");
          setReplyToId(null);
          setReplyToName("");
          notify.success("Đã đăng bình luận thành công!");
        },
        onError: (err) => {
          notify.error(parseApiError(err, "Không thể gửi bình luận."));
        },
      },
    });

  const comments = useMemo(() => {
    const rawItems = (commentsRes as any)?.data?.items ?? (commentsRes as any)?.data ?? [];
    if (!Array.isArray(rawItems)) return [];
    return rawItems.map((c: any) => ({
      id: c.id,
      authorName: c.displayName || c.username || "Thành viên",
      avatarUrl: resolveMediaUrl(c.avatar, "avatar", "/Marin_Kitagawa.jpg"),
      createdAt: formatTimeAgo(c.updateAt ?? c.editedAt),
      content: c.content,
    }));
  }, [commentsRes]);

  const handleSendComment = () => {
    if (!isAuthenticated) {
      notify.warning("Vui lòng đăng nhập để gửi bình luận!");
      return;
    }

    if (!episodeId) {
      notify.warning("Bộ phim hiện chưa có tập nào để bình luận.");
      return;
    }

    if (!commentText.trim()) {
      notify.warning("Vui lòng nhập nội dung bình luận!");
      return;
    }

    createComment({
      data: {
        episodeId,
        content: commentText.trim(),
        replyToCommentId: (replyToId ?? null) as unknown as CreateCommentDtoReplyToCommentId,
      },
    });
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
      <SectionHeader title={`Bình luận (${comments.length})`} />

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

      {replyToId && (
        <Stack
          direction="row"
          spacing={1}
          sx={{ alignItems: "center", mb: 1.5, color: "#B3B3B3", fontSize: "0.8125rem" }}
        >
          <Typography sx={{ fontSize: "0.8125rem" }}>
            Đang trả lời <strong style={{ color: "#E5232F" }}>{replyToName}</strong>
          </Typography>
          <Button
            variant="ghost"
            size="small"
            onClick={() => {
              setReplyToId(null);
              setReplyToName("");
            }}
            sx={{ px: 1, py: 0.25, fontSize: "0.75rem" }}
          >
            Hủy
          </Button>
        </Stack>
      )}

      {/* Comment Input Box */}
      <Stack direction="row" spacing={2} sx={{ mb: 3 }}>
        <TextField
          fullWidth
          multiline
          rows={2}
          placeholder={
            isAuthenticated
              ? episodeId
                ? "Chia sẻ cảm nghĩ của bạn về tập phim này..."
                : "Chưa có tập phim để bình luận..."
              : "Đăng nhập để chia sẻ cảm nghĩ của bạn..."
          }
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          disabled={!isAuthenticated || !episodeId || isPosting}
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
          disabled={!isAuthenticated || !episodeId || isPosting}
        >
          {isPosting ? "Đang gửi..." : "Gửi"}
        </Button>
      </Stack>

      {isLoading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
          <CircularProgress size={28} sx={{ color: "#E5232F" }} />
        </Box>
      ) : comments.length === 0 ? (
        <Typography sx={{ fontSize: "0.875rem", color: "#8C8C8C", textAlign: "center", py: 3 }}>
          {episodeId
            ? "Chưa có bình luận nào. Hãy là người đầu tiên chia sẻ cảm nghĩ!"
            : "Anime hiện chưa có tập phim để hiển thị bình luận."}
        </Typography>
      ) : (
        <Stack spacing={1}>
          {comments.map((comment: any) => (
            <CommentItem
              key={comment.id}
              id={comment.id}
              avatarUrl={comment.avatarUrl}
              authorName={comment.authorName}
              createdAt={comment.createdAt}
              content={comment.content}
              onReply={() => {
                if (!isAuthenticated) {
                  notify.warning("Vui lòng đăng nhập để phản hồi bình luận!");
                  return;
                }
                setReplyToId(comment.id);
                setReplyToName(comment.authorName);
              }}
            />
          ))}
        </Stack>
      )}

      {comments.length >= limit && (
        <Box sx={{ textAlign: "center", mt: 3 }}>
          <Button
            variant="secondary"
            size="small"
            onClick={() => setLimit((prev) => prev + 20)}
          >
            Tải thêm bình luận
          </Button>
        </Box>
      )}
    </Box>
  );
}
