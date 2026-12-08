'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Box,
  CircularProgress,
  Typography,
  Button,
  Chip,
  IconButton,
  Fade,
} from '@mui/material';
import {
  PlayArrow as BigPlayIcon,
  ErrorOutlined as ErrorIcon,
  Refresh as RetryIcon,
  Speed as StreamIcon,
} from '@mui/icons-material';
import Hls from 'hls.js';
import { QualityLevel, SignedParams } from '../../types/watch.types';
import { createCustomHlsLoader } from '../../libs/customHlsLoader';
import { PlayerControls } from './PlayerControls';

interface VideoPlayerProps {
  mediaAssetId: string;
  manifestUrl: string;
  signedParams: SignedParams;
  title: string;
  episodeTitle: string;
  isTheaterMode: boolean;
  onToggleTheaterMode: () => void;
  initialProgressSeconds?: number;
  onProgressSave?: (seconds: number) => void;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  mediaAssetId,
  manifestUrl,
  signedParams,
  title,
  episodeTitle,
  isTheaterMode,
  onToggleTheaterMode,
  initialProgressSeconds = 0,
  onProgressSave,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const hasRestoredProgressRef = useRef<boolean>(false);
  const lastSavedSecondRef = useRef<number>(0);

  // Player state
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isBuffering, setIsBuffering] = useState<boolean>(true);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [bufferedTime, setBufferedTime] = useState<number>(0);
  const [volume, setVolume] = useState<number>(0.8);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [controlsVisible, setControlsVisible] = useState<boolean>(true);
  const [playerError, setPlayerError] = useState<string | null>(null);

  // Quality levels
  const [qualityLevels, setQualityLevels] = useState<QualityLevel[]>([]);
  const [currentQualityId, setCurrentQualityId] = useState<number>(-1); // -1 = Auto
  const [activeResolutionLabel, setActiveResolutionLabel] = useState<string>('Auto');

  // Stream mode: direct CloudFront (CORS configured on AWS) vs fallback proxy
  const [useProxy, setUseProxy] = useState<boolean>(false);

  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Show controls on mouse move and hide after 3.5s
  const handleMouseMove = useCallback(() => {
    setControlsVisible(true);
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) {
        setControlsVisible(false);
      }
    }, 3500);
  }, [isPlaying]);

  const handleMouseLeave = useCallback(() => {
    if (isPlaying) {
      setControlsVisible(false);
    }
  }, [isPlaying]);

  // Initialize HLS.js
  const initHls = useCallback(() => {
    const video = videoRef.current;
    if (!video || !manifestUrl) return;

    // Clean up previous HLS instance
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    setPlayerError(null);
    setIsBuffering(true);

    if (Hls.isSupported()) {
      const CustomLoader = createCustomHlsLoader(mediaAssetId, signedParams, useProxy);

      const hls = new Hls({
        loader: CustomLoader as any,
        pLoader: CustomLoader as any,
        fLoader: CustomLoader as any,
        enableWorker: true,
        lowLatencyMode: false,
        backBufferLength: 90,
        maxBufferLength: 30,
        maxMaxBufferLength: 60,
      });

      hlsRef.current = hls;

      // Construct initial manifest request with signed parameters if available
      let sourceUrl = manifestUrl;
      if (signedParams.policy && !sourceUrl.includes('Policy=')) {
        const sep = sourceUrl.includes('?') ? '&' : '?';
        const q = new URLSearchParams({
          Policy: signedParams.policy,
          Signature: signedParams.signature,
          'Key-Pair-Id': signedParams.keyPairId,
        }).toString();
        sourceUrl = `${sourceUrl}${sep}${q}`;
      }

      hls.loadSource(sourceUrl);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, (_, data) => {
        setIsBuffering(false);
        const levels: QualityLevel[] = data.levels.map((lvl, index) => {
          let label = `${lvl.height}p`;
          if (lvl.height >= 1080) label = '1080p FHD';
          else if (lvl.height >= 720) label = '720p HD';
          else if (lvl.height >= 480) label = '480p SD';

          return {
            id: index,
            label,
            width: lvl.width,
            height: lvl.height,
            bitrate: lvl.bitrate,
          };
        });
        setQualityLevels(levels);
      });

      hls.on(Hls.Events.LEVEL_SWITCHED, (_, data) => {
        const lvl = hls.levels[data.level];
        if (lvl) {
          let label = `${lvl.height}p`;
          if (lvl.height >= 1080) label = '1080p';
          else if (lvl.height >= 720) label = '720p';
          else if (lvl.height >= 480) label = '480p';
          setActiveResolutionLabel(label);
        }
      });

      hls.on(Hls.Events.ERROR, (_, data) => {
        console.warn('[HLS Error Event]:', data);
        if (data.fatal) {
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              console.error('[HLS Fatal] Network error, recovering...');
              hls.startLoad();
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              console.error('[HLS Fatal] Media error, recovering...');
              hls.recoverMediaError();
              break;
            default:
              console.error('[HLS Fatal] Unrecoverable error');
              setPlayerError(`Lỗi phát video: ${data.details || 'Không thể tải phân đoạn video'}`);
              hls.destroy();
              break;
          }
        }
      });
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      // Native Safari HLS support
      let sourceUrl = manifestUrl;
      if (signedParams.policy && !sourceUrl.includes('Policy=')) {
        const sep = sourceUrl.includes('?') ? '&' : '?';
        const q = new URLSearchParams({
          Policy: signedParams.policy,
          Signature: signedParams.signature,
          'Key-Pair-Id': signedParams.keyPairId,
        }).toString();
        sourceUrl = `${sourceUrl}${sep}${q}`;
      }
      if (useProxy) {
        sourceUrl = `/api/stream-proxy?url=${encodeURIComponent(sourceUrl)}`;
      }
      video.src = sourceUrl;
    } else {
      setPlayerError('Trình duyệt không hỗ trợ phát chuẩn video HLS.');
    }
  }, [manifestUrl, mediaAssetId, signedParams, useProxy]);

  useEffect(() => {
    initHls();

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
    };
  }, [initHls]);

  useEffect(() => {
    hasRestoredProgressRef.current = false;
    lastSavedSecondRef.current = 0;
  }, [mediaAssetId]);

  // Video event handlers
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      setCurrentTime(video.currentTime);
      if (video.buffered.length > 0) {
        setBufferedTime(video.buffered.end(video.buffered.length - 1));
      }
      if (
        onProgressSave &&
        Math.abs(video.currentTime - lastSavedSecondRef.current) >= 10
      ) {
        lastSavedSecondRef.current = Math.floor(video.currentTime);
        onProgressSave(Math.floor(video.currentTime));
      }
    };

    const handleLoadedMetadata = () => {
      setDuration(video.duration);
      if (
        !hasRestoredProgressRef.current &&
        initialProgressSeconds > 5 &&
        (!video.duration || initialProgressSeconds < video.duration - 10)
      ) {
        video.currentTime = initialProgressSeconds;
        hasRestoredProgressRef.current = true;
      }
    };

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => {
      setIsPlaying(false);
      if (onProgressSave && video.currentTime > 0) {
        lastSavedSecondRef.current = Math.floor(video.currentTime);
        onProgressSave(Math.floor(video.currentTime));
      }
    };
    const handleWaiting = () => setIsBuffering(true);
    const handlePlaying = () => setIsBuffering(false);

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);
    video.addEventListener('waiting', handleWaiting);
    video.addEventListener('playing', handlePlaying);

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('waiting', handleWaiting);
      video.removeEventListener('playing', handlePlaying);
    };
  }, [initialProgressSeconds, onProgressSave]);

  // Fullscreen change listener
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  // Controls actions
  const togglePlayPause = () => {
    const video = videoRef.current;
    if (!video) return;

    if (isPlaying) {
      video.pause();
    } else {
      video.play().catch((err) => console.log('Autoplay prevented:', err));
    }
  };

  const handleSeek = (newTime: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const handleSkipTime = (deltaSeconds: number) => {
    const video = videoRef.current;
    if (!video) return;
    const target = Math.max(0, Math.min(video.duration || 0, video.currentTime + deltaSeconds));
    video.currentTime = target;
    setCurrentTime(target);
  };

  const handleVolumeChange = (newVol: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.volume = newVol;
    setVolume(newVol);
    if (newVol > 0 && isMuted) {
      video.muted = false;
      setIsMuted(false);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const toggleFullscreen = () => {
    const container = containerRef.current;
    if (!container) return;

    if (!document.fullscreenElement) {
      container.requestFullscreen().catch((err) => console.error('Fullscreen error:', err));
    } else {
      document.exitFullscreen().catch((err) => console.error('Exit fullscreen error:', err));
    }
  };

  const handlePlaybackRateChange = (rate: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.playbackRate = rate;
    setPlaybackRate(rate);
  };

  const handleQualityChange = (levelId: number) => {
    if (!hlsRef.current) return;
    hlsRef.current.currentLevel = levelId;
    setCurrentQualityId(levelId);
    if (levelId === -1) {
      setActiveResolutionLabel('Auto');
    } else {
      const q = qualityLevels.find((item) => item.id === levelId);
      if (q) setActiveResolutionLabel(q.label);
    }
  };

  // Keyboard controls shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }

      switch (e.key) {
        case ' ':
          e.preventDefault();
          togglePlayPause();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          handleSkipTime(-5);
          break;
        case 'ArrowRight':
          e.preventDefault();
          handleSkipTime(5);
          break;
        case 'ArrowUp':
          e.preventDefault();
          handleVolumeChange(Math.min(1, volume + 0.1));
          break;
        case 'ArrowDown':
          e.preventDefault();
          handleVolumeChange(Math.max(0, volume - 0.1));
          break;
        case 'f':
        case 'F':
          e.preventDefault();
          toggleFullscreen();
          break;
        case 'm':
        case 'M':
          e.preventDefault();
          toggleMute();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, volume, isMuted]);

  return (
    <Box
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      sx={{
        position: 'relative',
        width: '100%',
        aspectRatio: '16/9',
        bgcolor: '#000',
        borderRadius: isFullscreen ? 0 : 3,
        overflow: 'hidden',
        boxShadow: '0 20px 50px rgba(0,0,0,0.85)',
        border: isFullscreen ? 'none' : '1px solid rgba(255,255,255,0.08)',
        cursor: controlsVisible ? 'default' : 'none',
      }}
    >
      {/* Video Element */}
      <video
        ref={videoRef}
        onClick={togglePlayPause}
        playsInline
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          backgroundColor: '#000',
        }}
      />

      {/* Top Overlay Header: Title & Badges */}
      <Fade in={controlsVisible} timeout={250}>
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            background: 'linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.4) 60%, transparent 100%)',
            px: { xs: 2, sm: 3 },
            pt: 2,
            pb: 3,
            zIndex: 10,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            pointerEvents: 'none',
          }}
        >
          <Box>
            <Typography variant="subtitle1" sx={{ color: '#fff', fontWeight: 700, fontSize: { xs: '0.9rem', sm: '1.05rem' } }}>
              {title}
            </Typography>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.8rem' }}>
              {episodeTitle}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, pointerEvents: 'auto' }}>
            <Chip
              size="small"
              icon={<StreamIcon sx={{ fontSize: 14, color: '#4caf50 !important' }} />}
              label={`HLS ${activeResolutionLabel}`}
              sx={{
                bgcolor: 'rgba(0,0,0,0.65)',
                color: '#fff',
                fontWeight: 600,
                fontSize: '0.72rem',
                border: '1px solid rgba(255,255,255,0.15)',
              }}
            />
            <Chip
              size="small"
              label={useProxy ? 'Proxy CORS' : 'CloudFront Direct (CORS On)'}
              onClick={() => setUseProxy(!useProxy)}
              sx={{
                bgcolor: useProxy ? 'rgba(255, 152, 0, 0.2)' : 'rgba(76, 175, 80, 0.2)',
                color: useProxy ? '#ffa726' : '#66bb6a',
                border: `1px solid ${useProxy ? 'rgba(255, 152, 0, 0.5)' : 'rgba(76, 175, 80, 0.5)'}`,
                fontWeight: 700,
                fontSize: '0.7rem',
                cursor: 'pointer',
              }}
            />
          </Box>
        </Box>
      </Fade>

      {/* Buffering Indicator */}
      {isBuffering && !playerError && (
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            zIndex: 9,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 1.5,
          }}
        >
          <CircularProgress size={52} thickness={4} sx={{ color: '#E5232F' }} />
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)', fontWeight: 600 }}>
            Đang tải dữ liệu HLS...
          </Typography>
        </Box>
      )}

      {/* Big Center Play Button (when paused and not buffering) */}
      {!isPlaying && !isBuffering && !playerError && (
        <IconButton
          onClick={togglePlayPause}
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            zIndex: 9,
            bgcolor: 'rgba(229, 35, 47, 0.9)',
            color: '#fff',
            p: 2,
            boxShadow: '0 0 35px rgba(229, 35, 47, 0.6)',
            transition: '0.2s transform, 0.2s background-color',
            '&:hover': {
              bgcolor: '#ff2d3d',
              transform: 'translate(-50%, -50%) scale(1.1)',
            },
          }}
        >
          <BigPlayIcon sx={{ fontSize: 48 }} />
        </IconButton>
      )}

      {/* Player Error View */}
      {playerError && (
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            bgcolor: 'rgba(0,0,0,0.85)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 2,
            zIndex: 20,
            p: 3,
            textAlign: 'center',
          }}
        >
          <ErrorIcon sx={{ fontSize: 56, color: '#E5232F' }} />
          <Typography variant="h6" sx={{ color: '#fff', fontWeight: 600 }}>
            Không thể phát video
          </Typography>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', maxWidth: 480 }}>
            {playerError}
          </Typography>
          <Button
            variant="contained"
            startIcon={<RetryIcon />}
            onClick={initHls}
            sx={{
              bgcolor: '#E5232F',
              '&:hover': { bgcolor: '#c41823' },
              borderRadius: 2,
              mt: 1,
            }}
          >
            Thử lại
          </Button>
        </Box>
      )}

      {/* Custom Player Controls */}
      <PlayerControls
        isPlaying={isPlaying}
        currentTime={currentTime}
        duration={duration}
        bufferedTime={bufferedTime}
        volume={volume}
        isMuted={isMuted}
        isFullscreen={isFullscreen}
        isTheaterMode={isTheaterMode}
        playbackRate={playbackRate}
        qualityLevels={qualityLevels}
        currentQualityId={currentQualityId}
        onPlayPause={togglePlayPause}
        onSeek={handleSeek}
        onVolumeChange={handleVolumeChange}
        onToggleMute={toggleMute}
        onToggleFullscreen={toggleFullscreen}
        onToggleTheaterMode={onToggleTheaterMode}
        onPlaybackRateChange={handlePlaybackRateChange}
        onQualityChange={handleQualityChange}
        onSkipTime={handleSkipTime}
        visible={controlsVisible}
      />
    </Box>
  );
};
