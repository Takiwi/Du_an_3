'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Avatar,
  Stack,
  IconButton,
  CircularProgress,
} from '@mui/material';
import {
  Close as CloseIcon,
  PhotoCamera as CameraIcon,
  CloudUpload as UploadIcon,
  DeleteOutlined as ClearIcon,
} from '@mui/icons-material';

interface AvatarPickerModalProps {
  open: boolean;
  currentAvatar: string;
  isUploading?: boolean;
  onClose: () => void;
  onSelectAvatar: (url: string) => void;
  onUploadAvatar?: (file: File) => Promise<boolean>;
}

export const AvatarPickerModal: React.FC<AvatarPickerModalProps> = ({
  open,
  currentAvatar,
  isUploading = false,
  onClose,
  onUploadAvatar,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [isDragging, setIsDragging] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setSelectedFile(null);
      setPreviewUrl('');
      setFileError(null);
      setIsDragging(false);
    }
  }, [open]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handlePickedFile = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFileError('Vui lòng chọn tệp hình ảnh hợp lệ (PNG, JPG, WEBP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFileError('Dung lượng ảnh tối đa 5MB.');
      return;
    }
    setFileError(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (isUploading) return;
    handlePickedFile(e.dataTransfer.files?.[0]);
  };

  const handleSave = async () => {
    if (!selectedFile || !onUploadAvatar) return;
    await onUploadAvatar(selectedFile);
  };

  const displayAvatar = previewUrl || currentAvatar;

  return (
    <Dialog
      open={open}
      onClose={isUploading ? undefined : onClose}
      maxWidth="xs"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            bgcolor: '#141414',
            color: '#fff',
            border: '1px solid #2A2A2A',
            borderRadius: 3,
            p: 0.5,
          },
        },
      }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pb: 1.5,
          borderBottom: '1px solid #222',
        }}
      >
        <Stack direction="row" spacing={1.2} sx={{ alignItems: 'center' }}>
          <Box
            sx={{
              width: 34,
              height: 34,
              borderRadius: 2,
              bgcolor: 'rgba(229, 35, 47, 0.14)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <CameraIcon sx={{ color: '#E5232F', fontSize: 20 }} />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, fontSize: '1.05rem', lineHeight: 1.2 }}>
              Cập nhật ảnh đại diện
            </Typography>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.55)' }}>
              Tải ảnh từ thiết bị lên hệ thống
            </Typography>
          </Box>
        </Stack>
        <IconButton
          onClick={onClose}
          disabled={isUploading}
          sx={{ color: 'rgba(255,255,255,0.7)', '&:hover': { color: '#fff' } }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 3, pb: 2 }}>
        {/* Avatar Preview */}
        <Stack sx={{ alignItems: 'center', mb: 3 }}>
          <Box sx={{ position: 'relative' }}>
            <Avatar
              src={displayAvatar}
              alt="Avatar preview"
              sx={{
                width: 116,
                height: 116,
                border: `3px solid ${selectedFile ? '#E5232F' : '#2A2A2A'}`,
                boxShadow: '0 8px 24px rgba(0,0,0,0.6)',
                bgcolor: '#1F1F1F',
                fontSize: '2.2rem',
                fontWeight: 700,
              }}
            />
            {isUploading && (
              <Box
                sx={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: '50%',
                  bgcolor: 'rgba(0,0,0,0.65)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <CircularProgress size={32} sx={{ color: '#E5232F' }} />
              </Box>
            )}
          </Box>

          {selectedFile ? (
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mt: 1.5 }}>
              <Typography
                variant="caption"
                sx={{
                  color: '#fff',
                  bgcolor: 'rgba(255,255,255,0.08)',
                  px: 1.2,
                  py: 0.4,
                  borderRadius: 1.5,
                  maxWidth: 230,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {selectedFile.name} ({(selectedFile.size / 1024).toFixed(0)} KB)
              </Typography>
              <IconButton
                size="small"
                disabled={isUploading}
                onClick={() => {
                  if (previewUrl) URL.revokeObjectURL(previewUrl);
                  setSelectedFile(null);
                  setPreviewUrl('');
                  setFileError(null);
                }}
                sx={{ color: 'rgba(255,255,255,0.6)', '&:hover': { color: '#E5232F' } }}
              >
                <ClearIcon fontSize="small" />
              </IconButton>
            </Stack>
          ) : (
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', mt: 1.2 }}>
              Ảnh đại diện hiện tại
            </Typography>
          )}
        </Stack>

        {/* Drag & Drop Upload Box */}
        <Box
          onClick={() => !isUploading && fileInputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            if (!isUploading) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          sx={{
            p: 3,
            borderRadius: 2.5,
            border: `1.5px dashed ${isDragging ? '#E5232F' : '#333'}`,
            bgcolor: isDragging ? 'rgba(229, 35, 47, 0.08)' : 'rgba(255,255,255,0.02)',
            textAlign: 'center',
            cursor: isUploading ? 'not-allowed' : 'pointer',
            transition: 'all 0.2s ease',
            '&:hover': {
              borderColor: isUploading ? '#333' : '#E5232F',
              bgcolor: isUploading ? 'rgba(255,255,255,0.02)' : 'rgba(229, 35, 47, 0.05)',
            },
          }}
        >
          <UploadIcon sx={{ fontSize: 34, color: '#E5232F', mb: 1 }} />
          <Typography variant="body2" sx={{ fontWeight: 600, color: '#fff', mb: 0.4 }}>
            Kéo thả ảnh vào đây hoặc nhấn để chọn
          </Typography>
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.55)', display: 'block' }}>
            Hỗ trợ PNG, JPG, WEBP · Tối đa 5MB · Khuyên dùng ảnh vuông
          </Typography>
          <input
            ref={fileInputRef}
            type="file"
            hidden
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => {
              handlePickedFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </Box>

        {fileError && (
          <Typography
            variant="caption"
            sx={{ color: '#ff5252', display: 'block', mt: 1.2, textAlign: 'center', fontWeight: 500 }}
          >
            {fileError}
          </Typography>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5, pt: 1, gap: 1 }}>
        <Button
          onClick={onClose}
          disabled={isUploading}
          sx={{ color: 'rgba(255,255,255,0.7)', textTransform: 'none', borderRadius: 2 }}
        >
          Hủy bỏ
        </Button>
        <Button
          variant="contained"
          onClick={handleSave}
          disabled={!selectedFile || isUploading}
          sx={{
            bgcolor: '#E5232F',
            '&:hover': { bgcolor: '#c41823' },
            '&.Mui-disabled': { bgcolor: 'rgba(229, 35, 47, 0.35)', color: 'rgba(255,255,255,0.5)' },
            borderRadius: 2,
            px: 3,
            textTransform: 'none',
            fontWeight: 700,
          }}
        >
          {isUploading ? 'Đang tải lên...' : 'Tải lên & Lưu'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
