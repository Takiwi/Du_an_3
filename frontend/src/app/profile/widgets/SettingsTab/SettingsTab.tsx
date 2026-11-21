'use client';

import React, { useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Stack,
  Grid,
  Avatar,
  Divider,
  InputAdornment,
  IconButton,
  Alert,
} from '@mui/material';
import {
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  Save as SaveIcon,
  Lock as LockIcon,
  Person as PersonIcon,
  PhotoCamera as CameraIcon,
  CheckCircle as ValidIcon,
  RadioButtonUnchecked as InvalidIcon,
} from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  updateProfileSchema,
  UpdateProfileFormSchema,
  changePasswordSchema,
  ChangePasswordFormSchema,
} from '../../validators/profile.validator';
import {
  UserProfileData,
  UpdateProfileInput,
  ChangePasswordInput,
} from '../../types/profile.types';

interface SettingsTabProps {
  profile: UserProfileData;
  onUpdateProfile: (input: UpdateProfileInput) => Promise<boolean>;
  onChangePassword: (input: ChangePasswordInput) => Promise<boolean>;
  onOpenAvatarPicker: () => void;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({
  profile,
  onUpdateProfile,
  onChangePassword,
  onOpenAvatarPicker,
}) => {
  const [showOldPass, setShowOldPass] = useState<boolean>(false);
  const [showNewPass, setShowNewPass] = useState<boolean>(false);
  const [showConfirmPass, setShowConfirmPass] = useState<boolean>(false);

  // Profile Form
  const {
    register: registerProfile,
    handleSubmit: handleSubmitProfile,
    formState: { errors: profileErrors, isSubmitting: isProfileSubmitting },
  } = useForm<UpdateProfileFormSchema>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      username: profile.username,
      bio: profile.bio || '',
      avatarUrl: profile.avatarUrl,
    },
  });

  // Password Form
  const {
    register: registerPassword,
    handleSubmit: handleSubmitPassword,
    watch: watchPassword,
    reset: resetPassword,
    formState: { errors: passwordErrors, isSubmitting: isPasswordSubmitting },
  } = useForm<ChangePasswordFormSchema>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      oldPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const newPasswordValue = watchPassword('newPassword') || '';

  // Password validation checklist checks
  const ruleLength = newPasswordValue.length >= 8 && newPasswordValue.length <= 32;
  const ruleUpper = /[A-Z]/.test(newPasswordValue);
  const ruleLower = /[a-z]/.test(newPasswordValue);
  const ruleNumber = /\d/.test(newPasswordValue);
  const ruleSpecial = /[@$!%*?&]/.test(newPasswordValue);

  const onSubmitProfile = async (data: UpdateProfileFormSchema) => {
    await onUpdateProfile({
      username: data.username,
      bio: data.bio,
      avatarUrl: profile.avatarUrl,
    });
  };

  const onSubmitPassword = async (data: ChangePasswordFormSchema) => {
    const success = await onChangePassword(data);
    if (success) {
      resetPassword();
    }
  };

  return (
    <Stack spacing={4}>
      {/* 1. Profile Info Form */}
      <Box
        component="form"
        onSubmit={handleSubmitProfile(onSubmitProfile)}
        sx={{
          bgcolor: '#141414',
          border: '1px solid #2A2A2A',
          borderRadius: 3,
          p: { xs: 2.5, sm: 3.5 },
        }}
      >
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 3 }}>
          <PersonIcon sx={{ color: '#E5232F', fontSize: 24 }} />
          <Typography variant="h6" sx={{ color: '#fff', fontWeight: 700, fontSize: '1.1rem' }}>
            Thông tin tài khoản
          </Typography>
        </Stack>

        <Grid container spacing={3}>
          {/* Avatar Preview & Change Button */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                p: 2.5,
                bgcolor: 'rgba(255,255,255,0.02)',
                border: '1px solid #262626',
                borderRadius: 2.5,
                gap: 1.5,
              }}
            >
              <Avatar
                src={profile.avatarUrl}
                alt={profile.username}
                sx={{ width: 96, height: 96, border: '3px solid #E5232F' }}
              />
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>
                Ảnh đại diện hiển thị
              </Typography>
              <Button
                variant="outlined"
                size="small"
                startIcon={<CameraIcon />}
                onClick={onOpenAvatarPicker}
                sx={{
                  color: '#fff',
                  borderColor: '#333',
                  borderRadius: 2,
                  textTransform: 'none',
                  fontSize: '0.8rem',
                  '&:hover': { borderColor: '#E5232F', bgcolor: 'rgba(229, 35, 47, 0.08)' },
                }}
              >
                Đổi ảnh đại diện
              </Button>
            </Box>
          </Grid>

          {/* Form Fields */}
          <Grid size={{ xs: 12, md: 8 }}>
            <Stack spacing={2.5}>
              {/* Username */}
              <Box>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)', fontWeight: 600, mb: 0.8, display: 'block' }}>
                  Tên người dùng (Username)
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  {...registerProfile('username')}
                  error={Boolean(profileErrors.username)}
                  helperText={profileErrors.username?.message || 'Chỉ cho phép 3-30 ký tự gồm chữ cái và số.'}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      bgcolor: 'rgba(255,255,255,0.04)',
                      color: '#fff',
                      borderRadius: 2,
                      '& fieldset': { borderColor: '#2A2A2A' },
                      '&:hover fieldset': { borderColor: '#444' },
                      '&.Mui-focused fieldset': { borderColor: '#E5232F' },
                    },
                    '& .MuiFormHelperText-root': {
                      color: profileErrors.username ? '#ff5252' : 'rgba(255,255,255,0.4)',
                    },
                  }}
                />
              </Box>

              {/* Email (Read-only) */}
              <Box>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)', fontWeight: 600, mb: 0.8, display: 'block' }}>
                  Địa chỉ Email (Đã liên kết)
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  value={profile.email}
                  disabled
                  helperText="Email định danh bảo mật, không thể thay đổi trực tiếp."
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      bgcolor: 'rgba(255,255,255,0.02)',
                      color: 'rgba(255,255,255,0.5)',
                      borderRadius: 2,
                      '& fieldset': { borderColor: '#222' },
                    },
                    '& .MuiFormHelperText-root': { color: 'rgba(255,255,255,0.4)' },
                  }}
                />
              </Box>

              {/* Bio */}
              <Box>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)', fontWeight: 600, mb: 0.8, display: 'block' }}>
                  Giới thiệu bản thân (Bio)
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  minRows={3}
                  maxRows={5}
                  {...registerProfile('bio')}
                  placeholder="Chia sẻ vài dòng về thể loại anime bạn yêu thích..."
                  error={Boolean(profileErrors.bio)}
                  helperText={profileErrors.bio?.message || 'Tối đa 200 ký tự.'}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      bgcolor: 'rgba(255,255,255,0.04)',
                      color: '#fff',
                      borderRadius: 2,
                      '& fieldset': { borderColor: '#2A2A2A' },
                      '&:hover fieldset': { borderColor: '#444' },
                      '&.Mui-focused fieldset': { borderColor: '#E5232F' },
                    },
                  }}
                />
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'flex-end', pt: 1 }}>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={isProfileSubmitting}
                  startIcon={<SaveIcon />}
                  sx={{
                    bgcolor: '#E5232F',
                    '&:hover': { bgcolor: '#c41823' },
                    borderRadius: 2,
                    textTransform: 'none',
                    fontWeight: 700,
                    px: 3,
                    py: 1,
                  }}
                >
                  {isProfileSubmitting ? 'Đang lưu...' : 'Lưu thay đổi'}
                </Button>
              </Box>
            </Stack>
          </Grid>
        </Grid>
      </Box>

      {/* 2. Change Password Form */}
      <Box
        component="form"
        onSubmit={handleSubmitPassword(onSubmitPassword)}
        sx={{
          bgcolor: '#141414',
          border: '1px solid #2A2A2A',
          borderRadius: 3,
          p: { xs: 2.5, sm: 3.5 },
        }}
      >
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 3 }}>
          <LockIcon sx={{ color: '#E5232F', fontSize: 24 }} />
          <Typography variant="h6" sx={{ color: '#fff', fontWeight: 700, fontSize: '1.1rem' }}>
            Đổi mật khẩu bảo mật
          </Typography>
        </Stack>

        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 7 }}>
            <Stack spacing={2.5}>
              {/* Old Password */}
              <Box>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)', fontWeight: 600, mb: 0.8, display: 'block' }}>
                  Mật khẩu hiện tại
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  type={showOldPass ? 'text' : 'password'}
                  {...registerPassword('oldPassword')}
                  error={Boolean(passwordErrors.oldPassword)}
                  helperText={passwordErrors.oldPassword?.message}
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton onClick={() => setShowOldPass(!showOldPass)} sx={{ color: 'rgba(255,255,255,0.5)' }}>
                            {showOldPass ? <VisibilityOffIcon sx={{ fontSize: 18 }} /> : <VisibilityIcon sx={{ fontSize: 18 }} />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    },
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      bgcolor: 'rgba(255,255,255,0.04)',
                      color: '#fff',
                      borderRadius: 2,
                      '& fieldset': { borderColor: '#2A2A2A' },
                      '&:hover fieldset': { borderColor: '#444' },
                      '&.Mui-focused fieldset': { borderColor: '#E5232F' },
                    },
                    '& .MuiFormHelperText-root': { color: '#ff5252' },
                  }}
                />
              </Box>

              {/* New Password */}
              <Box>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)', fontWeight: 600, mb: 0.8, display: 'block' }}>
                  Mật khẩu mới
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  type={showNewPass ? 'text' : 'password'}
                  {...registerPassword('newPassword')}
                  error={Boolean(passwordErrors.newPassword)}
                  helperText={passwordErrors.newPassword?.message}
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton onClick={() => setShowNewPass(!showNewPass)} sx={{ color: 'rgba(255,255,255,0.5)' }}>
                            {showNewPass ? <VisibilityOffIcon sx={{ fontSize: 18 }} /> : <VisibilityIcon sx={{ fontSize: 18 }} />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    },
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      bgcolor: 'rgba(255,255,255,0.04)',
                      color: '#fff',
                      borderRadius: 2,
                      '& fieldset': { borderColor: '#2A2A2A' },
                      '&:hover fieldset': { borderColor: '#444' },
                      '&.Mui-focused fieldset': { borderColor: '#E5232F' },
                    },
                    '& .MuiFormHelperText-root': { color: '#ff5252' },
                  }}
                />
              </Box>

              {/* Confirm Password */}
              <Box>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)', fontWeight: 600, mb: 0.8, display: 'block' }}>
                  Xác nhận mật khẩu mới
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  type={showConfirmPass ? 'text' : 'password'}
                  {...registerPassword('confirmPassword')}
                  error={Boolean(passwordErrors.confirmPassword)}
                  helperText={passwordErrors.confirmPassword?.message}
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton onClick={() => setShowConfirmPass(!showConfirmPass)} sx={{ color: 'rgba(255,255,255,0.5)' }}>
                            {showConfirmPass ? <VisibilityOffIcon sx={{ fontSize: 18 }} /> : <VisibilityIcon sx={{ fontSize: 18 }} />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    },
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      bgcolor: 'rgba(255,255,255,0.04)',
                      color: '#fff',
                      borderRadius: 2,
                      '& fieldset': { borderColor: '#2A2A2A' },
                      '&:hover fieldset': { borderColor: '#444' },
                      '&.Mui-focused fieldset': { borderColor: '#E5232F' },
                    },
                    '& .MuiFormHelperText-root': { color: '#ff5252' },
                  }}
                />
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'flex-start', pt: 1 }}>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={isPasswordSubmitting}
                  startIcon={<LockIcon />}
                  sx={{
                    bgcolor: '#E5232F',
                    '&:hover': { bgcolor: '#c41823' },
                    borderRadius: 2,
                    textTransform: 'none',
                    fontWeight: 700,
                    px: 3,
                    py: 1,
                  }}
                >
                  {isPasswordSubmitting ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
                </Button>
              </Box>
            </Stack>
          </Grid>

          {/* Password Strength Checklist (Rule from Password.vo.ts) */}
          <Grid size={{ xs: 12, md: 5 }}>
            <Box
              sx={{
                p: 2.5,
                bgcolor: 'rgba(255,255,255,0.02)',
                border: '1px solid #262626',
                borderRadius: 2.5,
              }}
            >
              <Typography variant="subtitle2" sx={{ color: '#fff', fontWeight: 700, mb: 1.5 }}>
                Yêu cầu mật khẩu an toàn:
              </Typography>

              <Stack spacing={1}>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                  {ruleLength ? <ValidIcon sx={{ fontSize: 16, color: '#4caf50' }} /> : <InvalidIcon sx={{ fontSize: 16, color: '#666' }} />}
                  <Typography variant="caption" sx={{ color: ruleLength ? '#4caf50' : 'rgba(255,255,255,0.6)' }}>
                    Từ 8 đến 32 ký tự
                  </Typography>
                </Stack>

                <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                  {ruleUpper ? <ValidIcon sx={{ fontSize: 16, color: '#4caf50' }} /> : <InvalidIcon sx={{ fontSize: 16, color: '#666' }} />}
                  <Typography variant="caption" sx={{ color: ruleUpper ? '#4caf50' : 'rgba(255,255,255,0.6)' }}>
                    Ít nhất 1 chữ in hoa (A-Z)
                  </Typography>
                </Stack>

                <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                  {ruleLower ? <ValidIcon sx={{ fontSize: 16, color: '#4caf50' }} /> : <InvalidIcon sx={{ fontSize: 16, color: '#666' }} />}
                  <Typography variant="caption" sx={{ color: ruleLower ? '#4caf50' : 'rgba(255,255,255,0.6)' }}>
                    Ít nhất 1 chữ in thường (a-z)
                  </Typography>
                </Stack>

                <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                  {ruleNumber ? <ValidIcon sx={{ fontSize: 16, color: '#4caf50' }} /> : <InvalidIcon sx={{ fontSize: 16, color: '#666' }} />}
                  <Typography variant="caption" sx={{ color: ruleNumber ? '#4caf50' : 'rgba(255,255,255,0.6)' }}>
                    Ít nhất 1 chữ số (0-9)
                  </Typography>
                </Stack>

                <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                  {ruleSpecial ? <ValidIcon sx={{ fontSize: 16, color: '#4caf50' }} /> : <InvalidIcon sx={{ fontSize: 16, color: '#666' }} />}
                  <Typography variant="caption" sx={{ color: ruleSpecial ? '#4caf50' : 'rgba(255,255,255,0.6)' }}>
                    Ít nhất 1 ký tự đặc biệt (@$!%*?&)
                  </Typography>
                </Stack>
              </Stack>
            </Box>
          </Grid>
        </Grid>
      </Box>
    </Stack>
  );
};
