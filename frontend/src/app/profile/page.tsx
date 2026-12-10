'use client';

import React, { Suspense } from 'react';
import {
  Box,
  Container,
  CircularProgress,
  Typography,
} from '@mui/material';
import Navbar from '@/app/widgets/Navbar/Navbar';
import Footer from '@/app/widgets/Footer/Footer';
import { useProfile } from './hooks/useProfile';
import { ProfileHeader } from './widgets/ProfileHeader/ProfileHeader';
import { OverviewTab } from './widgets/OverviewTab/OverviewTab';
import { BookmarksTab } from './widgets/BookmarksTab/BookmarksTab';
import { HistoryTab } from './widgets/HistoryTab/HistoryTab';
import { SettingsTab } from './widgets/SettingsTab/SettingsTab';
import { AvatarPickerModal } from './widgets/AvatarPickerModal/AvatarPickerModal';

function ProfileContent() {
  const {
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
    handleUploadAvatar,
    isUploadingAvatar,
    handleSelectAvatar,
    handleChangePassword,
    handleRemoveBookmark,
    handleClearHistory,
  } = useProfile();

  if (isLoading) {
    return (
      <Box
        sx={{
          minHeight: '60vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 2,
        }}
      >
        <CircularProgress size={44} sx={{ color: '#E5232F' }} />
        <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }}>
          Đang tải thông tin hồ sơ...
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ py: { xs: 2, md: 4 } }}>
      <ProfileHeader
        profile={profile}
        stats={stats}
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onOpenAvatarPicker={() => setIsAvatarModalOpen(true)}
      />

      {/* Tab Panels */}
      {activeTab === 'overview' && (
        <OverviewTab
          profile={profile}
          bookmarks={bookmarks}
          history={history}
          onNavigateTab={handleTabChange}
        />
      )}

      {activeTab === 'bookmarks' && (
        <BookmarksTab
          bookmarks={bookmarks}
          onRemoveBookmark={handleRemoveBookmark}
        />
      )}

      {activeTab === 'history' && (
        <HistoryTab
          history={history}
          onClearHistory={handleClearHistory}
        />
      )}

      {activeTab === 'settings' && (
        <SettingsTab
          profile={profile}
          onUpdateProfile={handleUpdateProfile}
          onChangePassword={handleChangePassword}
          onOpenAvatarPicker={() => setIsAvatarModalOpen(true)}
        />
      )}

      {/* Avatar Picker Modal */}
      <AvatarPickerModal
        open={isAvatarModalOpen}
        currentAvatar={profile.avatarUrl}
        isUploading={isUploadingAvatar}
        onClose={() => setIsAvatarModalOpen(false)}
        onSelectAvatar={handleSelectAvatar}
        onUploadAvatar={handleUploadAvatar}
      />
    </Box>
  );
}

export default function ProfilePage() {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#0A0A0A', color: '#fff' }}>
      <Navbar />
      <Container maxWidth="xl" sx={{ px: { xs: 2, sm: 3, md: 4 } }}>
        <Suspense
          fallback={
            <Box sx={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CircularProgress size={40} sx={{ color: '#E5232F' }} />
            </Box>
          }
        >
          <ProfileContent />
        </Suspense>
      </Container>
      <Footer />
    </Box>
  );
}
