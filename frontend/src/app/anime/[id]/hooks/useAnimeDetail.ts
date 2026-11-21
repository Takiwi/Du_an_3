"use client";

import { useState } from "react";
import { useAuth } from "@/libs/context/auth.context";
import { useNotify } from "@/components/ui";
import { AnimeDetailDto, EpisodeDetailDto } from "@/contracts/anime.contract";

export function useAnimeDetail(initialData: AnimeDetailDto) {
  const { isAuthenticated } = useAuth();
  const notify = useNotify();

  const [anime, setAnime] = useState<AnimeDetailDto>(initialData);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [userRating, setUserRating] = useState<number | null>(null);
  const [ratingDialogOpen, setRatingDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(0); // 0: Tập phim, 1: Nhân vật, 2: Bình luận
  const [selectedEpisode, setSelectedEpisode] = useState<EpisodeDetailDto | null>(
    initialData.episodes[0] || null
  );

  const toggleBookmark = () => {
    if (!isAuthenticated) {
      notify.warning("Vui lòng đăng nhập để lưu anime vào danh sách theo dõi!");
      return;
    }
    setIsBookmarked((prev) => !prev);
    notify.success(
      isBookmarked
        ? "Đã hủy lưu anime khỏi danh sách theo dõi"
        : "Đã thêm anime vào danh sách theo dõi của bạn!"
    );
  };

  const handleOpenRating = () => {
    if (!isAuthenticated) {
      notify.warning("Vui lòng đăng nhập để đánh giá phim!");
      return;
    }
    setRatingDialogOpen(true);
  };

  const handleCloseRating = () => {
    setRatingDialogOpen(false);
  };

  const handleSaveRating = (score: number) => {
    setUserRating(score);
    setRatingDialogOpen(false);
    notify.success(`Cảm ơn bạn đã đánh giá ${score}/10 sao cho bộ phim!`);
  };

  return {
    anime,
    selectedEpisode,
    setSelectedEpisode,
    isBookmarked,
    toggleBookmark,
    userRating,
    ratingDialogOpen,
    handleOpenRating,
    handleCloseRating,
    handleSaveRating,
    activeTab,
    setActiveTab,
    isAuthenticated,
  };
}
