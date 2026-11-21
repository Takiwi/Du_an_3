'use client';

import React, { useState } from 'react';
import {
  Box,
  Typography,
  Stack,
  TextField,
  InputAdornment,
  Avatar,
  Chip,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Tooltip,
  Menu,
  MenuItem,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import LockIcon from '@mui/icons-material/Lock';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';
import ShieldIcon from '@mui/icons-material/Shield';
import { AdminUserItem } from '../../types/admin.types';

interface UsersTabProps {
  users: AdminUserItem[];
  totalCount: number;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onToggleUserBan: (id: string, currentStatus: 'ACTIVE' | 'BANNED', username: string) => void;
  onChangeUserRole: (id: string, newRole: 'ADMIN' | 'USER' | 'VIP', username: string) => void;
}

export function UsersTab({
  users,
  totalCount,
  searchQuery,
  onSearchChange,
  onToggleUserBan,
  onChangeUserRole,
}: UsersTabProps) {
  const [roleMenuAnchor, setRoleMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedUser, setSelectedUser] = useState<AdminUserItem | null>(null);

  const handleOpenRoleMenu = (event: React.MouseEvent<HTMLElement>, user: AdminUserItem) => {
    setRoleMenuAnchor(event.currentTarget);
    setSelectedUser(user);
  };

  const handleCloseRoleMenu = () => {
    setRoleMenuAnchor(null);
    setSelectedUser(null);
  };

  const handleSelectRole = (newRole: 'ADMIN' | 'USER' | 'VIP') => {
    if (selectedUser) {
      onChangeUserRole(selectedUser.id, newRole, selectedUser.username);
    }
    handleCloseRoleMenu();
  };

  const getRoleBadge = (role: AdminUserItem['role']) => {
    switch (role) {
      case 'ADMIN':
        return (
          <Chip
            icon={<ShieldIcon sx={{ fontSize: '13px !important', color: '#E5232F !important' }} />}
            label="ADMIN"
            size="small"
            sx={{
              backgroundColor: 'rgba(229, 35, 47, 0.15)',
              color: '#E5232F',
              border: '1px solid rgba(229, 35, 47, 0.4)',
              fontWeight: 800,
              fontSize: '0.6875rem',
            }}
          />
        );
      case 'VIP':
        return (
          <Chip
            label="VIP MEMBER"
            size="small"
            sx={{
              backgroundColor: 'rgba(241, 196, 15, 0.15)',
              color: '#F1C40F',
              border: '1px solid rgba(241, 196, 15, 0.4)',
              fontWeight: 700,
              fontSize: '0.6875rem',
            }}
          />
        );
      case 'USER':
      default:
        return (
          <Chip
            label="USER"
            size="small"
            sx={{
              backgroundColor: '#1F1F1F',
              color: '#CCCCCC',
              border: '1px solid #2A2A2A',
              fontSize: '0.6875rem',
            }}
          />
        );
    }
  };

  return (
    <Box>
      {/* Title */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h1" sx={{ fontSize: '1.5rem', fontWeight: 800, color: '#FFFFFF', mb: 0.5 }}>
          Quản Lý Người Dùng & Phân Quyền ({totalCount})
        </Typography>
        <Typography sx={{ fontSize: '0.8125rem', color: '#8C8C8C' }}>
          Quản lý tài khoản thành viên, phân quyền vai trò (Admin / VIP / User) và xử lý vi phạm tài khoản.
        </Typography>
      </Box>

      {/* Search Input */}
      <Box
        sx={{
          p: 2,
          mb: 3,
          borderRadius: '10px',
          backgroundColor: '#141414',
          border: '1px solid #2A2A2A',
        }}
      >
        <TextField
          size="small"
          placeholder="Tìm theo username hoặc email..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: '#8C8C8C', fontSize: 20 }} />
                </InputAdornment>
              ),
            },
          }}
          sx={{
            width: { xs: '100%', sm: 380 },
            '& .MuiOutlinedInput-root': {
              backgroundColor: '#1F1F1F',
              border: '1px solid #2A2A2A',
              height: 38,
              fontSize: '0.8125rem',
            },
          }}
        />
      </Box>

      {/* Users Table */}
      <TableContainer
        component={Paper}
        sx={{
          backgroundColor: '#141414',
          border: '1px solid #2A2A2A',
          borderRadius: '12px',
          overflow: 'hidden',
        }}
      >
        <Table sx={{ minWidth: 750 }}>
          <TableHead>
            <TableRow sx={{ backgroundColor: '#1A1A1A' }}>
              <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.75rem' }}>THÀNH VIÊN</TableCell>
              <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.75rem', textAlign: 'center' }}>VAI TRÒ (ROLE)</TableCell>
              <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.75rem', textAlign: 'center' }}>TRẠNG THÁI</TableCell>
              <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.75rem', textAlign: 'center' }}>NGÀY THAM GIA</TableCell>
              <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.75rem', textAlign: 'center' }}>LẦN ĐĂNG NHẬP CUỐI</TableCell>
              <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.75rem', textAlign: 'center', width: 130 }}>THAO TÁC</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((user) => (
              <TableRow
                key={user.id}
                sx={{
                  borderBottom: '1px solid #1F1F1F',
                  '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.02)' },
                }}
              >
                {/* User Info */}
                <TableCell>
                  <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                    <Avatar
                      src={user.avatarUrl}
                      sx={{ width: 36, height: 36, border: '1px solid #2A2A2A' }}
                    >
                      {user.username.charAt(0)}
                    </Avatar>
                    <Box>
                      <Typography sx={{ fontWeight: 700, fontSize: '0.875rem', color: '#FFFFFF' }}>
                        {user.username}
                      </Typography>
                      <Typography sx={{ fontSize: '0.75rem', color: '#8C8C8C' }}>
                        {user.email}
                      </Typography>
                    </Box>
                  </Stack>
                </TableCell>

                {/* Role */}
                <TableCell sx={{ textAlign: 'center' }}>
                  {getRoleBadge(user.role)}
                </TableCell>

                {/* Status */}
                <TableCell sx={{ textAlign: 'center' }}>
                  <Chip
                    label={user.status === 'ACTIVE' ? 'Hoạt động' : 'Bị khóa'}
                    size="small"
                    sx={{
                      height: 22,
                      fontSize: '0.6875rem',
                      fontWeight: 700,
                      backgroundColor:
                        user.status === 'ACTIVE'
                          ? 'rgba(46, 204, 113, 0.12)'
                          : 'rgba(231, 76, 60, 0.12)',
                      color: user.status === 'ACTIVE' ? '#2ECC71' : '#E74C3C',
                      border:
                        user.status === 'ACTIVE'
                          ? '1px solid rgba(46, 204, 113, 0.3)'
                          : '1px solid rgba(231, 76, 60, 0.3)',
                    }}
                  />
                </TableCell>

                {/* Join Date */}
                <TableCell sx={{ textAlign: 'center', color: '#8C8C8C', fontSize: '0.8125rem' }}>
                  {user.createdAt}
                </TableCell>

                {/* Last Login */}
                <TableCell sx={{ textAlign: 'center', color: '#CCCCCC', fontSize: '0.8125rem' }}>
                  {user.lastLogin}
                </TableCell>

                {/* Actions */}
                <TableCell sx={{ textAlign: 'center' }}>
                  <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'center' }}>
                    <Tooltip title="Đổi vai trò người dùng">
                      <IconButton
                        size="small"
                        onClick={(e) => handleOpenRoleMenu(e, user)}
                        sx={{ color: '#8C8C8C', '&:hover': { color: '#F1C40F' } }}
                      >
                        <ManageAccountsIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>

                    <Tooltip title={user.status === 'ACTIVE' ? 'Khóa tài khoản' : 'Mở khóa tài khoản'}>
                      <IconButton
                        size="small"
                        onClick={() => onToggleUserBan(user.id, user.status, user.username)}
                        sx={{
                          color: user.status === 'ACTIVE' ? '#8C8C8C' : '#E74C3C',
                          '&:hover': { color: user.status === 'ACTIVE' ? '#E74C3C' : '#2ECC71' },
                        }}
                      >
                        {user.status === 'ACTIVE' ? <LockIcon fontSize="small" /> : <LockOpenIcon fontSize="small" />}
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Role Selection Menu */}
      <Menu
        anchorEl={roleMenuAnchor}
        open={Boolean(roleMenuAnchor)}
        onClose={handleCloseRoleMenu}
        slotProps={{
          paper: {
            sx: {
              backgroundColor: '#141414',
              border: '1px solid #2A2A2A',
              color: '#FFFFFF',
              borderRadius: '8px',
            },
          },
        }}
      >
        <MenuItem onClick={() => handleSelectRole('ADMIN')} sx={{ fontSize: '0.8125rem', color: '#E5232F', fontWeight: 600 }}>
          Gán quyền: Quản trị viên (ADMIN)
        </MenuItem>
        <MenuItem onClick={() => handleSelectRole('VIP')} sx={{ fontSize: '0.8125rem', color: '#F1C40F', fontWeight: 600 }}>
          Gán quyền: Thành viên VIP
        </MenuItem>
        <MenuItem onClick={() => handleSelectRole('USER')} sx={{ fontSize: '0.8125rem', color: '#CCCCCC' }}>
          Gán quyền: Người dùng cơ bản (USER)
        </MenuItem>
      </Menu>
    </Box>
  );
}
