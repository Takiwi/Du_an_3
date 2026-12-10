'use client';

import { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useSnackbar } from 'notistack';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/libs/context/auth.context';
import {
  getUserControllerUserInfoQueryKey,
  useUserControllerUpdate,
  useUserControllerUserInfo,
} from '@/generated/user/user/user';
import {
  getBookmarkControllerBookmarkCountQueryKey,
  getBookmarkControllerGetBookmarksQueryKey,
  useBookmarkControllerBookmarkCount,
  useBookmarkControllerDelete,
  useBookmarkControllerGetBookmarks,
} from '@/generated/user/bookmark/bookmark';
import {
  getWatchHistoryControllerGetWatchHistoryQueryKey,
  getWatchHistoryControllerWatchedStatsQueryKey,
  useWatchHistoryControllerDeleteAllHistory,
  useWatchHistoryControllerGetWatchHistory,
  useWatchHistoryControllerWatchedStats,
} from '@/generated/user/watch-history/watch-history';
import { useRatingControllerUserRatingStats } from '@/generated/anime/rating/rating';
import { useAccountControllerChangePassword } from '@/generated/auth/account/account';
import { useS3ControllerUploadUrl } from '@/generated/media/files/files';
import type { UpdateUserDtoBio } from '@/generated/user/model';
import { formatTimeAgo, resolveMediaUrl, extractNullableString } from '@/libs/utils/anime-mapper.util';
import { parseApiError } from '@/libs/utils/api-error.util';
import {
  UserProfileData,
  UserStats,
  ProfileBookmarkItem,
  ProfileHistoryItem,
  ProfileTabType,
  UpdateProfileInput,
  ChangePasswordInput,
} from '../types/profile.types';

export function useProfile() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();
  const { user, isAuthenticated, updateUser } = useAuth();

  const tabParam = (searchParams.get('tab') as ProfileTabType) || 'overview';
  const [activeTab, setActiveTab] = useState<ProfileTabType>(
    ['overview', 'bookmarks', 'history', 'settings'].includes(tabParam)
      ? tabParam
      : 'overview'
  );
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState<boolean>(false);

  useEffect(() => {
    if (tabParam && tabParam !== activeTab) {
      setActiveTab(tabParam);
    }
  }, [tabParam, activeTab]);

  const handleTabChange = (newTab: ProfileTabType) => {
    setActiveTab(newTab);
    router.push(`/profile?tab=${newTab}`, { scroll: false });
  };

  const {
    data: userInfoRes,
    isLoading: isLoadingUser,
    refetch: refetchUser,
  } = useUserControllerUserInfo({
    query: { enabled: isAuthenticated },
  });

  const { data: bookmarksRes, isLoading: isLoadingBookmarks } =
    useBookmarkControllerGetBookmarks(
      { page: 1, limit: 100 },
      { query: { enabled: isAuthenticated } }
    );

  const { data: historyRes, isLoading: isLoadingHistory } =
    useWatchHistoryControllerGetWatchHistory(
      { page: 1, limit: 100 },
      { query: { enabled: isAuthenticated } }
    );

  const { data: bookmarkCountRes } = useBookmarkControllerBookmarkCount({
    query: { enabled: isAuthenticated },
  });

  const { data: watchedStatsRes } = useWatchHistoryControllerWatchedStats({
    query: { enabled: isAuthenticated },
  });

  const { data: ratingStatsRes } = useRatingControllerUserRatingStats({
    query: { enabled: isAuthenticated },
  });

  const profile = useMemo<UserProfileData>(() => {
    const apiUser = userInfoRes?.data;

    return {
      id: apiUser?.id || user?.id || 'guest',
      username: apiUser?.username || user?.username || 'Khách',
      email: apiUser?.email || user?.email || '',
      avatarUrl: resolveMediaUrl(
        apiUser?.avatar ?? user?.avatarUrl,
        'avatar',
        '/Marin_Kitagawa.jpg'
      ),
      bannerUrl: '/banner.jpg',
      bio: extractNullableString(apiUser?.bio) ?? '',
      status: 'VERIFIED',
      role: user?.role === 'ADMIN' ? 'ADMIN' : 'USER',
      joinedAt: apiUser?.createdAt
        ? new Date(apiUser.createdAt).toLocaleDateString('vi-VN')
        : '',
    };
  }, [userInfoRes, user]);

  const bookmarks = useMemo<ProfileBookmarkItem[]>(() => {
    return (bookmarksRes?.data?.items ?? []).map((b) => ({
      id: b.id,
      animeId: b.id,
      slug: b.id,
      title: b.title,
      posterUrl: resolveMediaUrl(b.poster, 'poster', '/Marin_Kitagawa.jpg'),
      rating: 0,
      genres: [],
      status: 'Đang theo dõi',
      totalEpisodes: 0,
      currentEpisode: 1,
      savedAt: formatTimeAgo(
        typeof b.updateAt === 'string' ? b.updateAt : undefined
      ),
    }));
  }, [bookmarksRes]);

  const history = useMemo<ProfileHistoryItem[]>(() => {
    return (historyRes?.data?.items ?? []).map((h) => ({
      id: h.episodeId,
      animeId: h.episodeId,
      animeSlug: h.episodeId,
      animeTitle: h.episodeTitle || `Tập ${h.episodeNumber}`,
      episodeId: h.episodeId,
      episodeNumber: h.episodeNumber,
      episodeTitle: h.episodeTitle || `Tập ${h.episodeNumber}`,
      thumbnailUrl: resolveMediaUrl(h.thumbnail, 'thumbnail', '/banner.jpg'),
      progressSeconds: h.progressSeconds ?? 0,
      durationSeconds: h.duration > 0 ? h.duration : 1440,
      watchedAt: formatTimeAgo(h.lastWatchAt),
    }));
  }, [historyRes]);

  const stats = useMemo<UserStats>(() => {
    const totalSeconds =
      watchedStatsRes?.data?.timeWatched ??
      history.reduce((sum, item) => sum + (item.progressSeconds || 0), 0);
    return {
      bookmarksCount:
        bookmarkCountRes?.data?.count ??
        bookmarksRes?.data?.pagination?.total ??
        bookmarks.length,
      episodesWatched:
        watchedStatsRes?.data?.watched ??
        historyRes?.data?.pagination?.total ??
        history.length,
      totalWatchHours: Number((totalSeconds / 3600).toFixed(1)),
      avgRating: ratingStatsRes?.data?.averageRating ?? 0,
    };
  }, [
    bookmarks,
    bookmarksRes,
    bookmarkCountRes,
    history,
    historyRes,
    watchedStatsRes,
    ratingStatsRes,
  ]);

  const { mutateAsync: updateProfileMutate } = useUserControllerUpdate({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getUserControllerUserInfoQueryKey(),
        });
      },
    },
  });

  const { mutateAsync: changePasswordMutate } =
    useAccountControllerChangePassword();
  const { mutateAsync: createUploadUrlMutate, isPending: isUploadingAvatar } =
    useS3ControllerUploadUrl();

  const { mutate: deleteBookmarkMutate } = useBookmarkControllerDelete({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getBookmarkControllerGetBookmarksQueryKey(),
        });
        queryClient.invalidateQueries({
          queryKey: getBookmarkControllerBookmarkCountQueryKey(),
        });
        enqueueSnackbar('Đã xóa anime khỏi danh sách theo dõi', {
          variant: 'info',
        });
      },
      onError: (err) => {
        enqueueSnackbar(parseApiError(err, 'Không thể xóa bookmark.'), {
          variant: 'error',
        });
      },
    },
  });

  const { mutate: clearHistoryMutate } =
    useWatchHistoryControllerDeleteAllHistory({
      mutation: {
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: getWatchHistoryControllerGetWatchHistoryQueryKey(),
          });
          queryClient.invalidateQueries({
            queryKey: getWatchHistoryControllerWatchedStatsQueryKey(),
          });
          enqueueSnackbar('Đã xóa toàn bộ lịch sử xem phim', {
            variant: 'info',
          });
        },
        onError: (err) => {
          enqueueSnackbar(parseApiError(err, 'Không thể xóa lịch sử xem.'), {
            variant: 'error',
          });
        },
      },
    });

  const handleUpdateProfile = async (input: UpdateProfileInput) => {
    try {
      const nextUsername = input.username?.trim();
      await updateProfileMutate({
        data: {
          ...(nextUsername && nextUsername !== profile.username
            ? { username: nextUsername }
            : {}),
          bio: (input.bio?.trim() || null) as unknown as UpdateUserDtoBio,
        },
      });

      updateUser({
        username: nextUsername || profile.username,
        avatarUrl: input.avatarUrl,
      });

      enqueueSnackbar('Cập nhật thông tin hồ sơ thành công!', {
        variant: 'success',
      });
      return true;
    } catch (err) {
      enqueueSnackbar(
        parseApiError(err, 'Không thể cập nhật hồ sơ. Vui lòng thử lại!'),
        { variant: 'error' }
      );
      return false;
    }
  };

  const handleUploadAvatar = async (file: File): Promise<boolean> => {
    if (!profile.id || profile.id === 'guest') {
      enqueueSnackbar('Vui lòng đăng nhập để tải ảnh đại diện!', {
        variant: 'warning',
      });
      return false;
    }

    try {
      const res = await createUploadUrlMutate({
        data: {
          mediaType: 'IMAGE',
          purpose: 'AVATAR',
          mimeType: file.type || 'image/jpeg',
          ownerId: profile.id,
        },
      });

      const payload = ((res as any)?.data ?? res) as {
        uploadUrl?: string;
        fields?: Record<string, string>;
      };

      if (!payload?.uploadUrl) {
        throw new Error('Không nhận được Presigned URL từ media-service.');
      }

      const formData = new FormData();
      Object.entries(payload.fields || {}).forEach(([k, v]) => {
        formData.append(k, String(v));
      });
      formData.append('file', file);

      try {
        const uploadRes = await fetch(payload.uploadUrl, {
          method: 'POST',
          body: formData,
        });

        if (!uploadRes.ok) {
          throw new Error(`Upload S3 thất bại (HTTP ${uploadRes.status}).`);
        }
      } catch (fetchErr) {
        const isCorsOpaqueError =
          fetchErr instanceof TypeError &&
          /failed to fetch|networkerror/i.test(fetchErr.message);
        if (!isCorsOpaqueError) {
          throw fetchErr;
        }
      }

      const previewUrl = URL.createObjectURL(file);
      updateUser({ avatarUrl: previewUrl });
      setIsAvatarModalOpen(false);
      enqueueSnackbar(
        'Đã tải ảnh đại diện lên hệ thống! Ảnh sẽ được đồng bộ tự động.',
        { variant: 'success' }
      );

      setTimeout(() => {
        queryClient.invalidateQueries({
          queryKey: getUserControllerUserInfoQueryKey(),
        });
        refetchUser();
      }, 1500);

      return true;
    } catch (err) {
      enqueueSnackbar(
        parseApiError(err, 'Không thể tải ảnh đại diện lên hệ thống.'),
        { variant: 'error' }
      );
      return false;
    }
  };

  const handleSelectAvatar = async (avatarUrl: string) => {
    updateUser({ avatarUrl });
    setIsAvatarModalOpen(false);
    enqueueSnackbar('Đã cập nhật ảnh đại diện trên giao diện!', {
      variant: 'success',
    });
  };

  const handleChangePassword = async (input: ChangePasswordInput) => {
    if (!profile.id || profile.id === 'guest') {
      enqueueSnackbar('Vui lòng đăng nhập để đổi mật khẩu!', {
        variant: 'warning',
      });
      return false;
    }
    try {
      await changePasswordMutate({
        data: { newPassword: input.newPassword },
      });
      enqueueSnackbar('Đổi mật khẩu thành công!', { variant: 'success' });
      return true;
    } catch (err) {
      enqueueSnackbar(
        parseApiError(err, 'Đổi mật khẩu thất bại. Vui lòng thử lại!'),
        { variant: 'error' }
      );
      return false;
    }
  };

  const handleRemoveBookmark = (animeId: string) => {
    deleteBookmarkMutate({ id: animeId });
  };

  const handleClearHistory = () => {
    clearHistoryMutate();
  };

  return {
    profile,
    stats,
    bookmarks,
    history,
    isLoading:
      isAuthenticated &&
      (isLoadingUser || isLoadingBookmarks || isLoadingHistory),
    activeTab,
    isAvatarModalOpen,
    setIsAvatarModalOpen,
    handleTabChange,
    handleUpdateProfile,
    handleUploadAvatar,
    isUploadingAvatar,
    handleSelectAvatar,
    handleChangePassword,
    handleRemoveBookmark,
    handleClearHistory,
    refetch: () => {
      refetchUser();
    },
    isAuthenticated,
  };
}
