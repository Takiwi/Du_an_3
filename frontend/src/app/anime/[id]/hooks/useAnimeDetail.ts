"use client";

import { useState, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/libs/context/auth.context";
import { useNotify } from "@/components/ui";
import { AnimeDetailDto } from "@/contracts/anime.contract";
import {
  getAnimeControllerDetailQueryKey,
  useAnimeControllerDetail,
} from "@/generated/anime/anime/anime";
import { useCategoryControllerGetCategories } from "@/generated/anime/category/category";
import { useEpisodeControllerGetEpisodeList } from "@/generated/anime/episode/episode";
import {
  getRatingControllerGetRankQueryKey,
  useRatingControllerRatingIncrease,
} from "@/generated/anime/rating/rating";
import {
  getBookmarkControllerGetBookmarksQueryKey,
  useBookmarkControllerCreate,
  useBookmarkControllerDelete,
  useBookmarkControllerGetBookmarks,
} from "@/generated/user/bookmark/bookmark";
import { useWatchHistoryControllerGetWatchHistory } from "@/generated/user/watch-history/watch-history";
import {
  mapAnimeDtoToDetail,
  mapEpisodeDtoToDetail,
} from "@/libs/utils/anime-mapper.util";
import { parseApiError } from "@/libs/utils/api-error.util";

export function useAnimeDetail(animeId: string) {
  const { isAuthenticated } = useAuth();
  const notify = useNotify();
  const queryClient = useQueryClient();

  const [userRating, setUserRating] = useState<number | null>(null);
  const [ratingDialogOpen, setRatingDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(0); // 0: Tập phim, 1: Nhân vật, 2: Bình luận

  const {
    data: detailRes,
    isLoading: isLoadingAnime,
    isError: isAnimeError,
  } = useAnimeControllerDetail(animeId, {
    query: { enabled: Boolean(animeId) },
  });

  const { data: categoriesRes } = useCategoryControllerGetCategories();

  const { data: episodesRes, isLoading: isLoadingEpisodes } =
    useEpisodeControllerGetEpisodeList(
      { animeId, page: 1, limit: 100 },
      { query: { enabled: Boolean(animeId) } }
    );

  const { data: historyRes } = useWatchHistoryControllerGetWatchHistory(
    { page: 1, limit: 100 },
    { query: { enabled: isAuthenticated } }
  );

  const { data: bookmarksRes } = useBookmarkControllerGetBookmarks(
    { page: 1, limit: 100 },
    { query: { enabled: isAuthenticated } }
  );

  const isBookmarked = useMemo(() => {
    const list = bookmarksRes?.data?.items ?? [];
    return list.some((b) => b.id === animeId);
  }, [bookmarksRes, animeId]);

  const anime = useMemo<AnimeDetailDto | null>(() => {
    const dto = detailRes?.data;
    if (!dto) return null;

    const historyMap = new Map<string, number>();
    for (const h of historyRes?.data?.items ?? []) {
      historyMap.set(h.episodeId, h.progressSeconds ?? 0);
    }

    const categoryTitleMap = new Map<string, string>(
      (categoriesRes?.data ?? []).map((c) => [c.id, c.title])
    );

    const mapped = mapAnimeDtoToDetail(dto);
    mapped.categories = mapped.categories.map(
      (c) => categoryTitleMap.get(c) ?? c
    );
    const episodes = (episodesRes?.data?.items ?? [])
      .map((ep) => {
        const epDetail = mapEpisodeDtoToDetail(ep, animeId);
        const savedProgress = historyMap.get(ep.id);
        return {
          ...epDetail,
          progressSeconds: savedProgress,
        };
      })
      .sort((a, b) => a.episodeNumber - b.episodeNumber);

    return {
      ...mapped,
      episodes,
    };
  }, [detailRes, categoriesRes, episodesRes, historyRes, animeId]);

  const { mutate: createBookmark, isPending: isAddingBookmark } =
    useBookmarkControllerCreate({
      mutation: {
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: getBookmarkControllerGetBookmarksQueryKey(),
          });
          notify.success("Đã thêm anime vào danh sách theo dõi của bạn!");
        },
        onError: (err) => {
          notify.error(parseApiError(err, "Không thể lưu anime vào danh sách."));
        },
      },
    });

  const { mutate: deleteBookmark, isPending: isRemovingBookmark } =
    useBookmarkControllerDelete({
      mutation: {
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: getBookmarkControllerGetBookmarksQueryKey(),
          });
          notify.success("Đã hủy lưu anime khỏi danh sách theo dõi");
        },
        onError: (err) => {
          notify.error(parseApiError(err, "Không thể xóa anime khỏi danh sách."));
        },
      },
    });

  const { mutate: submitRating, isPending: isSubmittingRating } =
    useRatingControllerRatingIncrease({
      mutation: {
        onSuccess: (_, variables) => {
          setUserRating(variables.data.score);
          setRatingDialogOpen(false);
          queryClient.invalidateQueries({
            queryKey: getAnimeControllerDetailQueryKey(animeId),
          });
          queryClient.invalidateQueries({
            queryKey: getRatingControllerGetRankQueryKey(),
          });
          notify.success(
            `Cảm ơn bạn đã đánh giá ${variables.data.score}/10 sao cho bộ phim!`
          );
        },
        onError: (err) => {
          notify.error(parseApiError(err, "Không thể gửi đánh giá phim."));
        },
      },
    });

  const toggleBookmark = () => {
    if (!isAuthenticated) {
      notify.warning("Vui lòng đăng nhập để lưu anime vào danh sách theo dõi!");
      return;
    }
    if (isAddingBookmark || isRemovingBookmark) return;

    if (isBookmarked) {
      deleteBookmark({ id: animeId });
    } else {
      createBookmark({ id: animeId });
    }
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
    if (isSubmittingRating) return;
    submitRating({ data: { animeId, score } });
  };

  return {
    anime,
    isLoading: isLoadingAnime || isLoadingEpisodes,
    isError: isAnimeError,
    selectedEpisode: anime?.episodes[0] || null,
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
