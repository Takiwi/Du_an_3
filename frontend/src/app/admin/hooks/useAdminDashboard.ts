'use client';

import { useState, useMemo } from 'react';
import { useNotify } from '@/components/ui';
import {
  AdminTabType,
  AdminAnimeItem,
  AdminEpisodeItem,
  AdminUserItem,
} from '../types/admin.types';
import {
  MOCK_ADMIN_STATS,
  MOCK_ADMIN_ANIMES,
  MOCK_ADMIN_EPISODES,
  MOCK_ADMIN_USERS,
  MOCK_MICROSERVICES,
} from '../data/admin.mock';

export function useAdminDashboard() {
  const notify = useNotify();

  const [activeTab, setActiveTab] = useState<AdminTabType>('overview');
  const [stats] = useState(MOCK_ADMIN_STATS);
  const [animes, setAnimes] = useState<AdminAnimeItem[]>(MOCK_ADMIN_ANIMES);
  const [episodes, setEpisodes] = useState<AdminEpisodeItem[]>(MOCK_ADMIN_EPISODES);
  const [users, setUsers] = useState<AdminUserItem[]>(MOCK_ADMIN_USERS);
  const [microservices] = useState(MOCK_MICROSERVICES);

  // Search & filter states
  const [animeSearch, setAnimeSearch] = useState('');
  const [animeFormatFilter, setAnimeFormatFilter] = useState<string>('ALL');
  const [episodeSearch, setEpisodeSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');

  // Modals state
  const [isAnimeModalOpen, setIsAnimeModalOpen] = useState(false);
  const [editingAnime, setEditingAnime] = useState<AdminAnimeItem | null>(null);

  const [isEpisodeModalOpen, setIsEpisodeModalOpen] = useState(false);

  // Filtered Animes
  const filteredAnimes = useMemo(() => {
    return animes.filter((a) => {
      const matchSearch =
        a.title.toLowerCase().includes(animeSearch.toLowerCase()) ||
        a.japaneseTitle?.toLowerCase().includes(animeSearch.toLowerCase());
      const matchFormat =
        animeFormatFilter === 'ALL' || a.type === animeFormatFilter;
      return matchSearch && matchFormat;
    });
  }, [animes, animeSearch, animeFormatFilter]);

  // Filtered Episodes
  const filteredEpisodes = useMemo(() => {
    return episodes.filter((ep) => {
      return (
        ep.animeTitle.toLowerCase().includes(episodeSearch.toLowerCase()) ||
        ep.title.toLowerCase().includes(episodeSearch.toLowerCase()) ||
        ep.videoMediaId.toLowerCase().includes(episodeSearch.toLowerCase())
      );
    });
  }, [episodes, episodeSearch]);

  // Filtered Users
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      return (
        u.username.toLowerCase().includes(userSearch.toLowerCase()) ||
        u.email.toLowerCase().includes(userSearch.toLowerCase())
      );
    });
  }, [users, userSearch]);

  // Handlers for Anime CRUD
  const handleOpenAddAnime = () => {
    setEditingAnime(null);
    setIsAnimeModalOpen(true);
  };

  const handleOpenEditAnime = (anime: AdminAnimeItem) => {
    setEditingAnime(anime);
    setIsAnimeModalOpen(true);
  };

  const handleSaveAnime = (data: Partial<AdminAnimeItem>) => {
    if (editingAnime) {
      setAnimes((prev) =>
        prev.map((a) => (a.id === editingAnime.id ? { ...a, ...data } : a))
      );
      notify.success(`Đã cập nhật anime "${data.title || editingAnime.title}" thành công!`);
    } else {
      const newAnime: AdminAnimeItem = {
        id: `a-${Date.now()}`,
        title: data.title || 'Anime mới',
        japaneseTitle: data.japaneseTitle || '',
        posterUrl: data.posterUrl || '/Marin_Kitagawa.jpg',
        type: data.type || 'TV',
        season: data.season || 'SPRING',
        year: data.year || 2026,
        status: data.status || 'ONGOING',
        totalEpisodes: data.totalEpisodes || 12,
        rating: 9.0,
        views: 0,
        categories: data.categories || ['Action'],
        studios: data.studios || ['CloverWorks'],
        updatedAt: new Date().toISOString().split('T')[0],
      };
      setAnimes((prev) => [newAnime, ...prev]);
      notify.success(`Đã thêm mới bộ anime "${newAnime.title}" thành công!`);
    }
    setIsAnimeModalOpen(false);
  };

  const handleDeleteAnime = (id: string, title: string) => {
    setAnimes((prev) => prev.filter((a) => a.id !== id));
    notify.info(`Đã xóa bộ anime "${title}" khỏi hệ thống.`);
  };

  // Handlers for Episode CRUD
  const handleOpenAddEpisode = () => {
    setIsEpisodeModalOpen(true);
  };

  const handleSaveEpisode = (data: {
    animeId: string;
    episodeNumber: number;
    title: string;
    videoMediaId: string;
    duration: number;
  }) => {
    const anime = animes.find((a) => a.id === data.animeId);
    const newEp: AdminEpisodeItem = {
      id: `ep-${Date.now()}`,
      animeId: data.animeId,
      animeTitle: anime?.title || 'Unknown Anime',
      episodeNumber: Number(data.episodeNumber),
      title: data.title || `Tập ${data.episodeNumber}`,
      duration: Number(data.duration) || 1440,
      videoMediaId: data.videoMediaId || 'e6d5aa83-53c7-4290-b327-d7aa676a9696',
      status: 'READY',
      createdAt: new Date().toISOString().split('T')[0],
    };
    setEpisodes((prev) => [newEp, ...prev]);
    setIsEpisodeModalOpen(false);
    notify.success(`Đã upload & cấu hình tập ${newEp.episodeNumber} thành công!`);
  };

  const handleDeleteEpisode = (id: string, epNum: number) => {
    setEpisodes((prev) => prev.filter((e) => e.id !== id));
    notify.info(`Đã gỡ tập ${epNum} khỏi danh sách phát.`);
  };

  // Handlers for User Management
  const handleToggleUserBan = (id: string, currentStatus: 'ACTIVE' | 'BANNED', username: string) => {
    const nextStatus = currentStatus === 'ACTIVE' ? 'BANNED' : 'ACTIVE';
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, status: nextStatus } : u))
    );
    notify.warning(
      nextStatus === 'BANNED'
        ? `Đã khóa tài khoản người dùng "${username}".`
        : `Đã mở khóa tài khoản người dùng "${username}".`
    );
  };

  const handleChangeUserRole = (id: string, newRole: 'ADMIN' | 'USER' | 'VIP', username: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, role: newRole } : u))
    );
    notify.success(`Đã cập nhật vai trò của "${username}" thành "${newRole}".`);
  };

  return {
    activeTab,
    setActiveTab,
    stats,
    microservices,
    // Animes
    animes: filteredAnimes,
    totalAnimeCount: animes.length,
    animeSearch,
    setAnimeSearch,
    animeFormatFilter,
    setAnimeFormatFilter,
    isAnimeModalOpen,
    setIsAnimeModalOpen,
    editingAnime,
    handleOpenAddAnime,
    handleOpenEditAnime,
    handleSaveAnime,
    handleDeleteAnime,
    // Episodes
    episodes: filteredEpisodes,
    totalEpisodeCount: episodes.length,
    episodeSearch,
    setEpisodeSearch,
    isEpisodeModalOpen,
    setIsEpisodeModalOpen,
    handleOpenAddEpisode,
    handleSaveEpisode,
    handleDeleteEpisode,
    // Users
    users: filteredUsers,
    totalUserCount: users.length,
    userSearch,
    setUserSearch,
    handleToggleUserBan,
    handleChangeUserRole,
  };
}
