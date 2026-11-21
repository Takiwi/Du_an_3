'use client';

import React, { useState } from 'react';
import {
  Box,
  IconButton,
  Slider,
  Typography,
  Stack,
  Menu,
  MenuItem,
  Tooltip,
  Fade,
} from '@mui/material';
import {
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  VolumeUp as VolumeUpIcon,
  VolumeOff as VolumeOffIcon,
  VolumeDown as VolumeDownIcon,
  Fullscreen as FullscreenIcon,
  FullscreenExit as FullscreenExitIcon,
  Settings as SettingsIcon,
  Speed as SpeedIcon,
  HighQuality as QualityIcon,
  Replay10 as Replay10Icon,
  Forward10 as Forward10Icon,
  Tv as TheaterIcon,
} from '@mui/icons-material';
import { QualityLevel } from '../../types/watch.types';

interface PlayerControlsProps {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  bufferedTime: number;
  volume: number;
  isMuted: boolean;
  isFullscreen: boolean;
  isTheaterMode: boolean;
  playbackRate: number;
  qualityLevels: QualityLevel[];
  currentQualityId: number; // -1 for auto
  onPlayPause: () => void;
  onSeek: (newTime: number) => void;
  onVolumeChange: (newVol: number) => void;
  onToggleMute: () => void;
  onToggleFullscreen: () => void;
  onToggleTheaterMode: () => void;
  onPlaybackRateChange: (rate: number) => void;
  onQualityChange: (levelId: number) => void;
  onSkipTime: (deltaSeconds: number) => void;
  visible: boolean;
}

function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;

  if (hrs > 0) {
    return `${hrs}:${remMins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${remMins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export const PlayerControls: React.FC<PlayerControlsProps> = ({
  isPlaying,
  currentTime,
  duration,
  bufferedTime,
  volume,
  isMuted,
  isFullscreen,
  isTheaterMode,
  playbackRate,
  qualityLevels,
  currentQualityId,
  onPlayPause,
  onSeek,
  onVolumeChange,
  onToggleMute,
  onToggleFullscreen,
  onToggleTheaterMode,
  onPlaybackRateChange,
  onQualityChange,
  onSkipTime,
  visible,
}) => {
  const [qualityAnchorEl, setQualityAnchorEl] = useState<null | HTMLElement>(null);
  const [speedAnchorEl, setSpeedAnchorEl] = useState<null | HTMLElement>(null);

  // Quality menu
  const handleOpenQuality = (e: React.MouseEvent<HTMLElement>) => {
    setQualityAnchorEl(e.currentTarget);
  };
  const handleCloseQuality = () => setQualityAnchorEl(null);

  const handleSelectQuality = (id: number) => {
    onQualityChange(id);
    handleCloseQuality();
  };

  // Speed menu
  const handleOpenSpeed = (e: React.MouseEvent<HTMLElement>) => {
    setSpeedAnchorEl(e.currentTarget);
  };
  const handleCloseSpeed = () => setSpeedAnchorEl(null);

  const handleSelectSpeed = (rate: number) => {
    onPlaybackRateChange(rate);
    handleCloseSpeed();
  };

  // Timeline seek handler
  const handleTimelineChange = (_: Event, value: number | number[]) => {
    onSeek(value as number);
  };

  const getVolumeIcon = () => {
    if (isMuted || volume === 0) return <VolumeOffIcon />;
    if (volume < 0.5) return <VolumeDownIcon />;
    return <VolumeUpIcon />;
  };

  const currentQualityLabel =
    currentQualityId === -1
      ? 'Auto'
      : qualityLevels.find((q) => q.id === currentQualityId)?.label || 'Auto';

  return (
    <Fade in={visible} timeout={250}>
      <Box
        sx={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          background: 'linear-gradient(to top, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.6) 60%, transparent 100%)',
          px: { xs: 1.5, sm: 2.5 },
          pt: 4,
          pb: 1.5,
          zIndex: 10,
          userSelect: 'none',
        }}
      >
        {/* Timeline Slider with Buffer Indicator */}
        <Box sx={{ position: 'relative', width: '100%', mb: 0.5 }}>
          {/* Buffer track */}
          {duration > 0 && (
            <Box
              sx={{
                position: 'absolute',
                top: '50%',
                left: 0,
                transform: 'translateY(-50%)',
                height: 4,
                width: `${Math.min(100, (bufferedTime / duration) * 100)}%`,
                bgcolor: 'rgba(255, 255, 255, 0.28)',
                borderRadius: 2,
                pointerEvents: 'none',
              }}
            />
          )}

          <Slider
            size="small"
            value={currentTime}
            min={0}
            max={duration || 100}
            step={0.1}
            onChange={handleTimelineChange}
            sx={{
              color: '#E5232F',
              height: 4,
              padding: '13px 0',
              '&:hover': {
                height: 6,
              },
              '& .MuiSlider-thumb': {
                width: 14,
                height: 14,
                transition: '0.2s',
                '&:hover, &.Mui-focusVisible': {
                  boxShadow: '0 0 0 8px rgba(229, 35, 47, 0.25)',
                },
              },
              '& .MuiSlider-track': {
                border: 'none',
                bgcolor: '#E5232F',
              },
              '& .MuiSlider-rail': {
                opacity: 0.2,
                bgcolor: '#ffffff',
              },
            }}
          />
        </Box>

        {/* Action Controls Row */}
        <Stack
          direction="row"
          sx={{
            alignItems: 'center',
            justifyContent: 'space-between',
            color: '#fff',
          }}
        >
          {/* Left Controls: Play, Skip 10s, Volume, Time */}
          <Stack
            direction="row"
            spacing={{ xs: 0.5, sm: 1.5 }}
            sx={{ alignItems: 'center' }}
          >
            <Tooltip title={isPlaying ? 'Tạm dừng (Space)' : 'Phát (Space)'}>
              <IconButton onClick={onPlayPause} sx={{ color: '#fff', '&:hover': { color: '#E5232F' } }}>
                {isPlaying ? <PauseIcon sx={{ fontSize: 28 }} /> : <PlayIcon sx={{ fontSize: 28 }} />}
              </IconButton>
            </Tooltip>

            <Tooltip title="Lùi 10s (←)">
              <IconButton onClick={() => onSkipTime(-10)} sx={{ color: 'rgba(255,255,255,0.85)' }}>
                <Replay10Icon sx={{ fontSize: 22 }} />
              </IconButton>
            </Tooltip>

            <Tooltip title="Tua tới 10s (→)">
              <IconButton onClick={() => onSkipTime(10)} sx={{ color: 'rgba(255,255,255,0.85)' }}>
                <Forward10Icon sx={{ fontSize: 22 }} />
              </IconButton>
            </Tooltip>

            {/* Volume with hover slider */}
            <Stack
              direction="row"
              spacing={1}
              sx={{ alignItems: 'center', position: 'relative' }}
            >
              <Tooltip title={isMuted ? 'Bật âm thanh (M)' : 'Tắt âm thanh (M)'}>
                <IconButton onClick={onToggleMute} sx={{ color: '#fff' }}>
                  {getVolumeIcon()}
                </IconButton>
              </Tooltip>

              <Box sx={{ width: { xs: 50, sm: 80 } }}>
                <Slider
                  size="small"
                  value={isMuted ? 0 : volume * 100}
                  min={0}
                  max={100}
                  onChange={(_, val) => onVolumeChange((val as number) / 100)}
                  sx={{
                    color: '#fff',
                    height: 4,
                    '& .MuiSlider-thumb': {
                      width: 10,
                      height: 10,
                    },
                  }}
                />
              </Box>
            </Stack>

            {/* Current / Duration display */}
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.85rem', ml: 1 }}>
              {formatTime(currentTime)} / {formatTime(duration)}
            </Typography>
          </Stack>

          {/* Right Controls: Quality, Speed, Theater, Fullscreen */}
          <Stack
            direction="row"
            spacing={{ xs: 0.5, sm: 1 }}
            sx={{ alignItems: 'center' }}
          >
            {/* Quality Selector */}
            <Tooltip title="Chất lượng hình ảnh">
              <IconButton
                onClick={handleOpenQuality}
                sx={{
                  color: currentQualityId !== -1 ? '#E5232F' : '#fff',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  px: 1,
                  borderRadius: 1.5,
                  bgcolor: 'rgba(255,255,255,0.08)',
                }}
              >
                <QualityIcon sx={{ fontSize: 18, mr: 0.5 }} />
                {currentQualityLabel}
              </IconButton>
            </Tooltip>

            {/* Quality Menu */}
            <Menu
              anchorEl={qualityAnchorEl}
              open={Boolean(qualityAnchorEl)}
              onClose={handleCloseQuality}
              slotProps={{
                paper: {
                  sx: {
                    bgcolor: '#141414',
                    color: '#fff',
                    border: '1px solid #2A2A2A',
                    minWidth: 140,
                  },
                },
              }}
            >
              <MenuItem
                selected={currentQualityId === -1}
                onClick={() => handleSelectQuality(-1)}
                sx={{
                  fontSize: '0.85rem',
                  fontWeight: currentQualityId === -1 ? 700 : 400,
                  color: currentQualityId === -1 ? '#E5232F' : '#fff',
                }}
              >
                Tự động (Auto)
              </MenuItem>
              {qualityLevels.map((lvl) => (
                <MenuItem
                  key={lvl.id}
                  selected={currentQualityId === lvl.id}
                  onClick={() => handleSelectQuality(lvl.id)}
                  sx={{
                    fontSize: '0.85rem',
                    fontWeight: currentQualityId === lvl.id ? 700 : 400,
                    color: currentQualityId === lvl.id ? '#E5232F' : '#fff',
                  }}
                >
                  {lvl.label} ({lvl.width}x{lvl.height})
                </MenuItem>
              ))}
            </Menu>

            {/* Playback Speed */}
            <Tooltip title="Tốc độ phát">
              <IconButton
                onClick={handleOpenSpeed}
                sx={{
                  color: playbackRate !== 1 ? '#E5232F' : '#fff',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  px: 1,
                  borderRadius: 1.5,
                  bgcolor: 'rgba(255,255,255,0.08)',
                }}
              >
                <SpeedIcon sx={{ fontSize: 18, mr: 0.3 }} />
                {playbackRate}x
              </IconButton>
            </Tooltip>

            {/* Speed Menu */}
            <Menu
              anchorEl={speedAnchorEl}
              open={Boolean(speedAnchorEl)}
              onClose={handleCloseSpeed}
              slotProps={{
                paper: {
                  sx: {
                    bgcolor: '#141414',
                    color: '#fff',
                    border: '1px solid #2A2A2A',
                    minWidth: 110,
                  },
                },
              }}
            >
              {[0.5, 0.75, 1, 1.25, 1.5, 2].map((rate) => (
                <MenuItem
                  key={rate}
                  selected={playbackRate === rate}
                  onClick={() => handleSelectSpeed(rate)}
                  sx={{
                    fontSize: '0.85rem',
                    fontWeight: playbackRate === rate ? 700 : 400,
                    color: playbackRate === rate ? '#E5232F' : '#fff',
                  }}
                >
                  {rate === 1 ? '1x (Chuẩn)' : `${rate}x`}
                </MenuItem>
              ))}
            </Menu>

            {/* Theater Mode */}
            <Tooltip title={isTheaterMode ? 'Chế độ mặc định' : 'Chế độ rạp chiếu'}>
              <IconButton
                onClick={onToggleTheaterMode}
                sx={{
                  color: isTheaterMode ? '#E5232F' : '#fff',
                  display: { xs: 'none', md: 'inline-flex' },
                }}
              >
                <TheaterIcon sx={{ fontSize: 22 }} />
              </IconButton>
            </Tooltip>

            {/* Fullscreen */}
            <Tooltip title={isFullscreen ? 'Thu nhỏ (F)' : 'Toàn màn hình (F)'}>
              <IconButton onClick={onToggleFullscreen} sx={{ color: '#fff' }}>
                {isFullscreen ? <FullscreenExitIcon sx={{ fontSize: 26 }} /> : <FullscreenIcon sx={{ fontSize: 26 }} />}
              </IconButton>
            </Tooltip>
          </Stack>
        </Stack>
      </Box>
    </Fade>
  );
};
