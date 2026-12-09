'use client';

import React, { useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button as MuiButton,
  Checkbox,
  Chip,
  CircularProgress,
  FormControl,
  Grid,
  InputLabel,
  ListItemText,
  MenuItem,
  OutlinedInput,
  Paper,
  Select,
  SelectChangeEvent,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';
import ShieldIcon from '@mui/icons-material/Shield';
import VpnKeyIcon from '@mui/icons-material/VpnKey';
import { AdminPermissionItem, AdminRoleItem } from '../../types/admin.types';

interface RbacTabProps {
  roles: AdminRoleItem[];
  permissions: AdminPermissionItem[];
  isLoading?: boolean;
  error?: string | null;
  isAssigningRole?: boolean;
  onAssignRole: (userId: string, roleIds: string[]) => Promise<boolean>;
}

export function RbacTab({
  roles,
  permissions,
  isLoading = false,
  error = null,
  isAssigningRole = false,
  onAssignRole,
}: RbacTabProps) {
  const [targetUserId, setTargetUserId] = useState('');
  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>([]);

  const permissionMap = useMemo(() => {
    const map = new Map<string, AdminPermissionItem>();
    permissions.forEach((p) => map.set(p.id, p));
    return map;
  }, [permissions]);

  const roleMap = useMemo(() => {
    const map = new Map<string, AdminRoleItem>();
    roles.forEach((r) => map.set(r.id, r));
    return map;
  }, [roles]);

  // Tổng hợp tất cả quyền mà các role đang chọn mang lại cho tài khoản
  const combinedPermissions = useMemo(() => {
    const uniquePermIds = new Set<string>();
    selectedRoleIds.forEach((rId) => {
      roleMap.get(rId)?.permissions.forEach((pId) => uniquePermIds.add(pId));
    });
    return Array.from(uniquePermIds).map((permId) => {
      const perm = permissionMap.get(permId);
      return {
        id: permId,
        label: perm ? `${perm.resource}:${perm.action}` : permId.slice(0, 8),
      };
    });
  }, [selectedRoleIds, roleMap, permissionMap]);

  const handleRoleSelectChange = (event: SelectChangeEvent<string[]>) => {
    const value = event.target.value;
    setSelectedRoleIds(typeof value === 'string' ? value.split(',') : value);
  };

  const handleSubmitAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetUserId.trim() || selectedRoleIds.length === 0) return;
    const ok = await onAssignRole(targetUserId, selectedRoleIds);
    if (ok) {
      setTargetUserId('');
      setSelectedRoleIds([]);
    }
  };

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, color: '#fff' }}>
          Phân quyền (RBAC)
        </Typography>
        <Typography variant="body2" sx={{ color: '#a1a1aa' }}>
          Roles & Permissions được cấu hình qua seed/migration; mỗi tài khoản có thể được gán một hoặc nhiều vai trò
        </Typography>
      </Box>

      {error && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          Không thể tải dữ liệu RBAC ({error}). Cần đăng nhập bằng tài khoản có quyền ADMIN.
        </Alert>
      )}

      {/* Assign Multiple Roles to Account Card */}
      <Paper
        component="form"
        onSubmit={handleSubmitAssign}
        sx={{
          bgcolor: '#141414',
          border: '1px solid #262626',
          borderRadius: 2,
          p: 2.5,
          mb: 3,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <ManageAccountsIcon sx={{ color: '#e50914' }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#fff' }}>
            Gán vai trò cho tài khoản (chọn 1 hoặc nhiều Roles)
          </Typography>
        </Box>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={2}
          sx={{ alignItems: { md: 'center' } }}
        >
          <TextField
            label="Account ID (UUID)"
            placeholder="Ví dụ: 550e8400-e29b-41d4-a716-446655440000"
            value={targetUserId}
            onChange={(e) => setTargetUserId(e.target.value)}
            size="small"
            fullWidth
            sx={{ flex: 2 }}
          />
          <FormControl size="small" sx={{ flex: 2, minWidth: 240 }}>
            <InputLabel>Danh sách vai trò</InputLabel>
            <Select
              multiple
              value={selectedRoleIds}
              onChange={handleRoleSelectChange}
              input={<OutlinedInput label="Danh sách vai trò" />}
              disabled={roles.length === 0}
              renderValue={(selected) => (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {selected.map((id) => {
                    const role = roleMap.get(id);
                    return (
                      <Chip
                        key={id}
                        label={role?.name ?? id}
                        size="small"
                        color={role?.name === 'ADMIN' ? 'error' : 'default'}
                        sx={{ fontWeight: 600 }}
                      />
                    );
                  })}
                </Box>
              )}
            >
              {roles.map((r) => (
                <MenuItem key={r.id} value={r.id}>
                  <Checkbox checked={selectedRoleIds.includes(r.id)} size="small" />
                  <ListItemText primary={r.name} />
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <MuiButton
            type="submit"
            variant="contained"
            color="error"
            disabled={isAssigningRole || !targetUserId.trim() || selectedRoleIds.length === 0}
            sx={{ textTransform: 'none', fontWeight: 600, minWidth: 160, height: 40 }}
          >
            {isAssigningRole ? 'Đang cập nhật...' : 'Cập nhật vai trò'}
          </MuiButton>
        </Stack>

        {selectedRoleIds.length > 0 && (
          <Box sx={{ mt: 2, pt: 1.5, borderTop: '1px solid #262626' }}>
            <Typography variant="caption" sx={{ color: '#a1a1aa', display: 'block', mb: 1 }}>
              Tổng quyền hợp nhất tài khoản sẽ nhận ({combinedPermissions.length}):
            </Typography>
            <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 0.75 }}>
              {combinedPermissions.map((p) => (
                <Chip
                  key={p.id}
                  label={p.label}
                  size="small"
                  color="info"
                  variant="outlined"
                  sx={{ fontSize: '0.72rem', fontWeight: 600 }}
                />
              ))}
            </Stack>
          </Box>
        )}
      </Paper>

      <Grid container spacing={3}>
        {/* ROLES TABLE */}
        <Grid size={{ xs: 12, lg: 6 }}>
          <Paper
            sx={{
              bgcolor: '#141414',
              border: '1px solid #262626',
              borderRadius: 2,
              overflow: 'hidden',
            }}
          >
            <Box
              sx={{
                p: 2,
                borderBottom: '1px solid #262626',
                display: 'flex',
                alignItems: 'center',
                gap: 1,
              }}
            >
              <ShieldIcon sx={{ color: '#e50914' }} />
              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#fff' }}>
                Vai trò hệ thống ({roles.length})
              </Typography>
            </Box>

            <TableContainer>
              <Table size="small">
                <TableHead sx={{ bgcolor: '#1c1c1c' }}>
                  <TableRow>
                    <TableCell sx={{ color: '#a1a1aa', fontWeight: 700 }}>Vai trò</TableCell>
                    <TableCell sx={{ color: '#a1a1aa', fontWeight: 700 }}>Quyền đi kèm</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={2} align="center" sx={{ py: 4 }}>
                        <CircularProgress size={24} color="error" />
                      </TableCell>
                    </TableRow>
                  ) : roles.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={2} align="center" sx={{ py: 4, color: '#71717a' }}>
                        Chưa có role nào
                      </TableCell>
                    </TableRow>
                  ) : (
                    roles.map((r) => (
                      <TableRow key={r.id} hover>
                        <TableCell sx={{ verticalAlign: 'top', py: 1.5 }}>
                          <Chip
                            label={r.name}
                            size="small"
                            color={r.name === 'ADMIN' ? 'error' : 'default'}
                            sx={{ fontWeight: 700, mb: 0.5 }}
                          />
                          <Typography
                            variant="caption"
                            sx={{ display: 'block', color: '#71717a', fontFamily: 'monospace' }}
                          >
                            {r.id}
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ py: 1.5 }}>
                          {r.permissions.length === 0 ? (
                            <Typography variant="caption" sx={{ color: '#71717a' }}>
                              Không có quyền
                            </Typography>
                          ) : (
                            <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 0.75 }}>
                              {r.permissions.map((permId) => {
                                const perm = permissionMap.get(permId);
                                const label = perm
                                  ? `${perm.resource}:${perm.action}`
                                  : permId.slice(0, 8);
                                return (
                                  <Chip
                                    key={permId}
                                    label={label}
                                    size="small"
                                    variant="outlined"
                                    sx={{
                                      color: '#d4d4d8',
                                      borderColor: '#3f3f46',
                                      fontSize: '0.72rem',
                                      fontWeight: 600,
                                    }}
                                  />
                                );
                              })}
                            </Stack>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>

        {/* PERMISSIONS TABLE */}
        <Grid size={{ xs: 12, lg: 6 }}>
          <Paper
            sx={{
              bgcolor: '#141414',
              border: '1px solid #262626',
              borderRadius: 2,
              overflow: 'hidden',
            }}
          >
            <Box
              sx={{
                p: 2,
                borderBottom: '1px solid #262626',
                display: 'flex',
                alignItems: 'center',
                gap: 1,
              }}
            >
              <VpnKeyIcon sx={{ color: '#3b82f6' }} />
              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#fff' }}>
                Danh sách quyền ({permissions.length})
              </Typography>
            </Box>

            <TableContainer>
              <Table size="small">
                <TableHead sx={{ bgcolor: '#1c1c1c' }}>
                  <TableRow>
                    <TableCell sx={{ color: '#a1a1aa', fontWeight: 700 }}>Resource</TableCell>
                    <TableCell sx={{ color: '#a1a1aa', fontWeight: 700 }}>Action</TableCell>
                    <TableCell sx={{ color: '#a1a1aa', fontWeight: 700 }}>ID</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={3} align="center" sx={{ py: 4 }}>
                        <CircularProgress size={24} color="error" />
                      </TableCell>
                    </TableRow>
                  ) : permissions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} align="center" sx={{ py: 4, color: '#71717a' }}>
                        Chưa có permission nào
                      </TableCell>
                    </TableRow>
                  ) : (
                    permissions.map((p) => (
                      <TableRow key={p.id} hover>
                        <TableCell>
                          <Chip label={p.resource} size="small" variant="outlined" />
                        </TableCell>
                        <TableCell>
                          <Chip label={p.action} size="small" color="info" variant="outlined" />
                        </TableCell>
                        <TableCell>
                          <Typography
                            variant="caption"
                            sx={{ color: '#71717a', fontFamily: 'monospace' }}
                          >
                            {p.id}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
