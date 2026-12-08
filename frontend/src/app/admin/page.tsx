'use client';

import React, { useState } from 'react';
import { Box, Drawer } from '@mui/material';
import { useAdminDashboard } from './hooks/useAdminDashboard';
import { AdminHeader } from './widgets/AdminHeader';
import { AdminSidebar } from './widgets/AdminSidebar';
import { OverviewTab } from './widgets/OverviewTab/OverviewTab';
import { AnimesTab } from './widgets/AnimesTab/AnimesTab';
import { AnimeModal } from './widgets/AnimesTab/AnimeModal';
import { EpisodesTab } from './widgets/EpisodesTab/EpisodesTab';
import { EpisodeModal } from './widgets/EpisodesTab/EpisodeModal';
import { CategoriesTab } from './widgets/CategoriesTab/CategoriesTab';
import { FranchisesTab } from './widgets/FranchisesTab/FranchisesTab';
import { RbacTab } from './widgets/RbacTab/RbacTab';
import { SystemTab } from './widgets/SystemTab/SystemTab';

export default function AdminDashboardPage() {
  const {
    activeTab,
    setActiveTab,
    stats,
    // Animes
    animes,
    allAnimes,
    totalAnimeCount,
    isLoadingAnimes,
    isSavingAnime,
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
    handleUploadMediaFile,
    isUploadingMedia,
    // Episodes
    episodes,
    totalEpisodeCount,
    isLoadingEpisodes,
    isSavingEpisode,
    selectedEpisodeAnimeId,
    setSelectedEpisodeAnimeId,
    episodeSearch,
    setEpisodeSearch,
    isEpisodeModalOpen,
    setIsEpisodeModalOpen,
    editingEpisode,
    handleOpenAddEpisode,
    handleOpenEditEpisode,
    handleSaveEpisode,
    handleDeleteEpisode,
    // Categories
    categories,
    isLoadingCategories,
    handleCreateCategory,
    handleUpdateCategory,
    handleDeleteCategory,
    // Franchises
    franchises,
    isSearchingFranchise,
    handleLookupFranchise,
    handleCreateFranchise,
    handleUpdateFranchise,
    handleDeleteFranchise,
    // RBAC
    roles,
    permissions,
    isLoadingRbac,
    rbacError,
    handleCreateRole,
    handleUpdateRole,
    handleDeleteRole,
    handleCreatePermission,
    handleUpdatePermission,
    handleDeletePermission,
    // System Health
    gatewayHealth,
    isCheckingHealth,
    checkGatewayHealth,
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
            categoryCount={categories.length}
            roleCount={roles.length}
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
            categoryCount={categories.length}
            roleCount={roles.length}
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
              isLoading={isLoadingAnimes}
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
              animes={allAnimes}
              selectedAnimeId={selectedEpisodeAnimeId}
              onSelectAnimeId={setSelectedEpisodeAnimeId}
              episodes={episodes}
              totalCount={totalEpisodeCount}
              isLoading={isLoadingEpisodes}
              searchQuery={episodeSearch}
              onSearchChange={setEpisodeSearch}
              onOpenAddModal={handleOpenAddEpisode}
              onOpenEditModal={handleOpenEditEpisode}
              onDeleteEpisode={handleDeleteEpisode}
            />
          )}

          {activeTab === 'categories' && (
            <CategoriesTab
              categories={categories}
              isLoading={isLoadingCategories}
              onCreateCategory={handleCreateCategory}
              onUpdateCategory={handleUpdateCategory}
              onDeleteCategory={handleDeleteCategory}
            />
          )}

          {activeTab === 'franchises' && (
            <FranchisesTab
              franchises={franchises}
              animes={allAnimes}
              isSearching={isSearchingFranchise}
              onLookupFranchise={handleLookupFranchise}
              onCreateFranchise={handleCreateFranchise}
              onUpdateFranchise={handleUpdateFranchise}
              onDeleteFranchise={handleDeleteFranchise}
            />
          )}

          {activeTab === 'rbac' && (
            <RbacTab
              roles={roles}
              permissions={permissions}
              isLoading={isLoadingRbac}
              error={rbacError}
              onCreateRole={handleCreateRole}
              onUpdateRole={handleUpdateRole}
              onDeleteRole={handleDeleteRole}
              onCreatePermission={handleCreatePermission}
              onUpdatePermission={handleUpdatePermission}
              onDeletePermission={handleDeletePermission}
            />
          )}

          {activeTab === 'system' && (
            <SystemTab
              gatewayHealth={gatewayHealth}
              isCheckingHealth={isCheckingHealth}
              onRefreshHealth={checkGatewayHealth}
            />
          )}
        </Box>
      </Box>

      {/* 3. Modal Dialogs */}
      <AnimeModal
        open={isAnimeModalOpen}
        anime={editingAnime}
        availableCategories={categories}
        isSaving={isSavingAnime}
        isUploading={isUploadingMedia}
        onClose={() => setIsAnimeModalOpen(false)}
        onSave={handleSaveAnime}
        onUploadMedia={handleUploadMediaFile}
      />

      <EpisodeModal
        open={isEpisodeModalOpen}
        animes={allAnimes}
        defaultAnimeId={selectedEpisodeAnimeId}
        episode={editingEpisode}
        isSaving={isSavingEpisode}
        isUploading={isUploadingMedia}
        onClose={() => setIsEpisodeModalOpen(false)}
        onSave={handleSaveEpisode}
      />
    </Box>
  );
}
