import { Avatar, Box, Stack, Typography } from "@mui/material";
import SubdirectoryArrowRightIcon from "@mui/icons-material/SubdirectoryArrowRight";
import Button from "./Button";

export interface CommentReply {
  id: string;
  avatarUrl?: string;
  authorName: string;
  createdAt: string;
  content: string;
  likesCount?: number;
}

interface CommentItemProps {
  id: string;
  avatarUrl?: string;
  authorName: string;
  createdAt: string;
  content: string;
  likesCount?: number;
  repliesCount?: number;
  replies?: CommentReply[];
  onReply?: () => void;
}

export default function CommentItem({
  authorName,
  createdAt,
  content,
  likesCount = 0,
  repliesCount = 0,
  replies = [],
  onReply,
}: CommentItemProps) {
  return (
    <Box
      sx={{
        py: 1.5,
        borderBottom: "1px solid #2A2A2A",
        "&:last-child": {
          borderBottom: "none",
        },
      }}
    >
      {/* Parent Comment */}
      <Stack direction="row" spacing={1.5} sx={{ alignItems: "flex-start" }}>
        <Avatar
          sx={{
            width: 38,
            height: 38,
            backgroundColor: "#E5232F",
            fontSize: "0.875rem",
            fontWeight: 600,
            border: "1px solid #2A2A2A",
          }}
        >
          {authorName.charAt(0).toUpperCase()}
        </Avatar>

        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          {/* Header */}
          <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
            <Typography sx={{ fontSize: "0.875rem", fontWeight: 600, color: "#FFFFFF" }}>
              {authorName}
            </Typography>
            <Typography sx={{ fontSize: "0.75rem", color: "#6B6B6B" }}>
              • {createdAt}
            </Typography>
          </Stack>

          {/* Content */}
          <Typography
            sx={{
              mt: 0.5,
              fontSize: "0.875rem",
              color: "#FFFFFF",
              lineHeight: 1.5,
              wordBreak: "break-word",
            }}
          >
            {content}
          </Typography>

          {/* Action Footer */}
          <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", mt: 1 }}>
            <Button variant="ghost" size="small" sx={{ px: 1, py: 0.25, fontSize: "0.75rem" }}>
              Thích ({likesCount})
            </Button>
            <Button
              variant="ghost"
              size="small"
              onClick={onReply}
              sx={{ px: 1, py: 0.25, fontSize: "0.75rem" }}
            >
              Trả lời {repliesCount > 0 ? `(${repliesCount})` : ""}
            </Button>
          </Stack>
        </Box>
      </Stack>

      {/* Nested Replies (1 cấp lồng nhau theo design.md) */}
      {replies.length > 0 && (
        <Box
          sx={{
            mt: 2,
            ml: { xs: 2, sm: 4.5 },
            pl: { xs: 1.5, sm: 2 },
            borderLeft: "2px solid #2A2A2A",
          }}
        >
          <Stack spacing={1.75}>
            {replies.map((reply) => (
              <Stack
                key={reply.id}
                direction="row"
                spacing={1.25}
                sx={{ alignItems: "flex-start" }}
              >
                <Avatar
                  sx={{
                    width: 30,
                    height: 30,
                    backgroundColor: "#1F1F1F",
                    color: "#FFFFFF",
                    fontSize: "0.75rem",
                    fontWeight: 600,
                    border: "1px solid #3A3A3A",
                  }}
                >
                  {reply.authorName.charAt(0).toUpperCase()}
                </Avatar>

                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                  <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                    <Typography
                      sx={{ fontSize: "0.8125rem", fontWeight: 600, color: "#FFFFFF" }}
                    >
                      {reply.authorName}
                    </Typography>
                    <Typography sx={{ fontSize: "0.6875rem", color: "#6B6B6B" }}>
                      • {reply.createdAt}
                    </Typography>
                  </Stack>

                  <Typography
                    sx={{
                      mt: 0.25,
                      fontSize: "0.8125rem",
                      color: "#E0E0E0",
                      lineHeight: 1.45,
                      wordBreak: "break-word",
                    }}
                  >
                    {reply.content}
                  </Typography>

                  <Stack direction="row" spacing={1} sx={{ alignItems: "center", mt: 0.5 }}>
                    <Button
                      variant="ghost"
                      size="small"
                      sx={{ px: 0.75, py: 0.2, fontSize: "0.6875rem", color: "#B3B3B3" }}
                    >
                      Thích ({reply.likesCount ?? 0})
                    </Button>
                    <Button
                      variant="ghost"
                      size="small"
                      onClick={onReply}
                      sx={{ px: 0.75, py: 0.2, fontSize: "0.6875rem", color: "#B3B3B3" }}
                    >
                      Trả lời
                    </Button>
                  </Stack>
                </Box>
              </Stack>
            ))}
          </Stack>
        </Box>
      )}
    </Box>
  );
}
