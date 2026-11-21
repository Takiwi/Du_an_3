'use client';

import React, { useState } from 'react';
import {
  Box,
  Drawer,
} from '@mui/material';
import { useAdminDashboard } from './hooks/useAdminDashboard';
import { AdminHeader } from './widgets/AdminHeader';
import { AdminSidebar } from './widgets/AdminSidebar';
import { OverviewTab } from './widgets/OverviewTab/OverviewTab';
import { AnimesTab } from './widgets/AnimesTab/AnimesTab';
import { AnimeModal } from './widgets/AnimesTab/AnimeModal';
import { EpisodesTab } from './widgets/EpisodesTab/EpisodesTab';
import { EpisodeModal } from './widgets/EpisodesTab/EpisodeModal';
import { UsersTab } from './widgets/UsersTab/UsersTab';
import { SystemTab } from './widgets/SystemTab/SystemTab';

export default function AdminDashboardPage() {
  const {
    activeTab,
    setActiveTab,
    stats,
    microservices,
    // Animes
    animes,
    totalAnimeCount,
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
    episodes,
    totalEpisodeCount,
    episodeSearch,
    setEpisodeSearch,
    isEpisodeModalOpen,
    setIsEpisodeModalOpen,
    handleOpenAddEpisode,
    handleSaveEpisode,
    handleDeleteEpisode,
    // Users
    users,
    totalUserCount,
    userSearch,
    setUserSearch,
    handleToggleUserBan,
    handleChangeUserRole,
  } = useAdminDashboard();

  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const handleToggleMobileSidebar = () => {
    setMobileDrawerOpen((prev) => !prev);
  };

  const handleSelectTabAndCloseMobile = (tab: typeof activeTab) => {
    setActiveTab(tab);
    setMobileDrawerOpen(false);
  };

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#000000', color: '#FFFFFF' }}>
      {/* 1. Admin Header */}
      <AdminHeader onToggleMobileSidebar={handleToggleMobileSidebar} />

      {/* 2. Main Admin Layout: Sidebar + Content */}
      <Box sx={{ display: 'flex' }}>
        {/* Desktop Sidebar */}
        <Box sx={{ display: { xs: 'none', md: 'block' } }}>
          <AdminSidebar
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            animeCount={totalAnimeCount}
            episodeCount={totalEpisodeCount}
            userCount={totalUserCount}
          />
        </Box>

        {/* Mobile Sidebar Drawer */}
        <Drawer
          anchor="left"
          open={mobileDrawerOpen}
          onClose={() => setMobileDrawerOpen(false)}
          slotProps={{
            paper: {
              sx: {
                backgroundColor: '#0D0D0D',
                borderRight: '1px solid #222222',
                width: 280,
              },
            },
          }}
        >
          <AdminSidebar
            activeTab={activeTab}
            onSelectTab={handleSelectTabAndCloseMobile}
            animeCount={totalAnimeCount}
            episodeCount={totalEpisodeCount}
            userCount={totalUserCount}
          />
        </Drawer>

        {/* Main Content Area */}
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            p: { xs: 2.5, md: 4 },
            minHeight: 'calc(100vh - 64px)',
            maxWidth: { xs: '100%', md: 'calc(100% - 260px)' },
          }}
        >
          {activeTab === 'overview' && (
            <OverviewTab
              stats={stats}
              episodes={episodes}
              onNavigateTab={setActiveTab}
              onOpenAddAnime={handleOpenAddAnime}
              onOpenAddEpisode={handleOpenAddEpisode}
            />
          )}

          {activeTab === 'animes' && (
            <AnimesTab
              animes={animes}
              totalCount={totalAnimeCount}
              searchQuery={animeSearch}
              onSearchChange={setAnimeSearch}
              formatFilter={animeFormatFilter}
              onFormatFilterChange={setAnimeFormatFilter}
              onOpenAddModal={handleOpenAddAnime}
              onOpenEditModal={handleOpenEditAnime}
              onDeleteAnime={handleDeleteAnime}
            />
          )}

          {activeTab === 'episodes' && (
            <EpisodesTab
              episodes={episodes}
              totalCount={totalEpisodeCount}
              searchQuery={episodeSearch}
              onSearchChange={setEpisodeSearch}
              onOpenAddModal={handleOpenAddEpisode}
              onDeleteEpisode={handleDeleteEpisode}
            />
          )}

          {activeTab === 'users' && (
            <UsersTab
              users={users}
              totalCount={totalUserCount}
              searchQuery={userSearch}
              onSearchChange={setUserSearch}
              onToggleUserBan={handleToggleUserBan}
              onChangeUserRole={handleChangeUserRole}
            />
          )}

          {activeTab === 'system' && (
            <SystemTab microservices={microservices} />
          )}
        </Box>
      </Box>

      {/* 3. Modal Dialogs */}
      <AnimeModal
        open={isAnimeModalOpen}
        anime={editingAnime}
        onClose={() => setIsAnimeModalOpen(false)}
        onSave={handleSaveAnime}
      />

      <EpisodeModal
        open={isEpisodeModalOpen}
        animes={animes}
        onClose={() => setIsEpisodeModalOpen(false)}
        onSave={handleSaveEpisode}
      />
    </Box>
  );
}
