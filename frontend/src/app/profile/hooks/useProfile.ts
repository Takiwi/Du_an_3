'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useSnackbar } from 'notistack';
import { useAuth } from '@/libs/context/auth.context';
import {
  UserProfileData,
  UserStats,
  ProfileBookmarkItem,
  ProfileHistoryItem,
  ProfileTabType,
  UpdateProfileInput,
  ChangePasswordInput,
} from '../types/profile.types';
import {
  MOCK_USER_PROFILE,
  MOCK_USER_STATS,
  MOCK_BOOKMARKS,
  MOCK_WATCH_HISTORY,
} from '../data/profile.mock';
import {
  fetchUserProfile,
  updateUserProfile,
  changeUserPassword,
} from '../services/profile.service';

export function useProfile() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { enqueueSnackbar } = useSnackbar();
  const { user, isAuthenticated, updateUser } = useAuth();

  const tabParam = (searchParams.get('tab') as ProfileTabType) || 'overview';
  const [activeTab, setActiveTab] = useState<ProfileTabType>(
    ['overview', 'bookmarks', 'history', 'settings'].includes(tabParam)
      ? tabParam
      : 'overview'
  );

  const [profile, setProfile] = useState<UserProfileData>({
    ...MOCK_USER_PROFILE,
    ...(user
      ? {
          username: user.username,
          email: user.email,
          avatarUrl: user.avatarUrl || MOCK_USER_PROFILE.avatarUrl,
        }
      : {}),
  });

  const [stats, setStats] = useState<UserStats>(MOCK_USER_STATS);
  const [bookmarks, setBookmarks] = useState<ProfileBookmarkItem[]>(MOCK_BOOKMARKS);
  const [history, setHistory] = useState<ProfileHistoryItem[]>(MOCK_WATCH_HISTORY);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState<boolean>(false);

  // Sync tab with URL
  useEffect(() => {
    if (tabParam && tabParam !== activeTab) {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  const handleTabChange = (newTab: ProfileTabType) => {
    setActiveTab(newTab);
    router.push(`/profile?tab=${newTab}`, { scroll: false });
  };

  // Load profile data
  const loadProfile = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await fetchUserProfile();
      if (user) {
        data.username = user.username;
        data.email = user.email;
        if (user.avatarUrl) data.avatarUrl = user.avatarUrl;
      }
      setProfile(data);
    } catch (err) {
      console.error('[useProfile] Failed to load profile:', err);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  // Update profile handler
  const handleUpdateProfile = async (input: UpdateProfileInput) => {
    try {
      const updated = await updateUserProfile(input);
      setProfile((prev) => ({
        ...prev,
        username: input.username,
        bio: input.bio ?? prev.bio,
        avatarUrl: input.avatarUrl ?? prev.avatarUrl,
      }));

      // Sync with global auth context
      updateUser({
        username: input.username,
        avatarUrl: input.avatarUrl,
      });

      enqueueSnackbar('Cập nhật thông tin hồ sơ thành công!', { variant: 'success' });
      return true;
    } catch {
      enqueueSnackbar('Không thể cập nhật hồ sơ. Vui lòng thử lại!', { variant: 'error' });
      return false;
    }
  };

  // Change avatar handler
  const handleSelectAvatar = async (avatarUrl: string) => {
    try {
      await handleUpdateProfile({
        username: profile.username,
        avatarUrl,
      });
      setIsAvatarModalOpen(false);
    } catch {
      enqueueSnackbar('Đổi ảnh đại diện thất bại', { variant: 'error' });
    }
  };

  // Change password handler
  const handleChangePassword = async (input: ChangePasswordInput) => {
    try {
      const res = await changeUserPassword(input);
      if (res.success) {
        enqueueSnackbar('Đổi mật khẩu thành công!', { variant: 'success' });
        return true;
      }
    } catch {
      enqueueSnackbar('Đổi mật khẩu thất bại. Vui lòng thử lại!', { variant: 'error' });
    }
    return false;
  };

  // Remove bookmark handler
  const handleRemoveBookmark = (animeId: string) => {
    setBookmarks((prev) => prev.filter((b) => b.animeId !== animeId));
    setStats((prev) => ({ ...prev, bookmarksCount: Math.max(0, prev.bookmarksCount - 1) }));
    enqueueSnackbar('Đã xóa anime khỏi danh sách theo dõi', { variant: 'info' });
  };

  // Clear history handler
  const handleClearHistory = () => {
    setHistory([]);
    enqueueSnackbar('Đã xóa toàn bộ lịch sử xem phim', { variant: 'info' });
  };

  return {
    profile,
    stats,
    bookmarks,
    history,
    isLoading,
    activeTab,
    isAvatarModalOpen,
    setIsAvatarModalOpen,
    handleTabChange,
    handleUpdateProfile,
    handleSelectAvatar,
    handleChangePassword,
    handleRemoveBookmark,
    handleClearHistory,
    refetch: loadProfile,
    isAuthenticated,
  };
}
