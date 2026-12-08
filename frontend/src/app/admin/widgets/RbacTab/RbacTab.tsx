'use client';

import React, { useState } from 'react';
import {
  Alert,
  Box,
  Button as MuiButton,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  OutlinedInput,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ShieldIcon from '@mui/icons-material/Shield';
import VpnKeyIcon from '@mui/icons-material/VpnKey';
import { AdminPermissionItem, AdminRoleItem } from '../../types/admin.types';

interface RbacTabProps {
  roles: AdminRoleItem[];
  permissions: AdminPermissionItem[];
  isLoading?: boolean;
  error?: string | null;
  onCreateRole: (name: string, maxMembers: number | null) => Promise<boolean>;
  onUpdateRole: (
    id: string,
    name: string,
    maxMembers: number | null,
    permissionIds: string[]
  ) => Promise<boolean>;
  onDeleteRole: (id: string) => void;
  onCreatePermission: (action: string, resource: string) => Promise<boolean>;
  onUpdatePermission: (id: string, action: string, resource: string) => Promise<boolean>;
  onDeletePermission: (id: string) => void;
}

export function RbacTab({
  roles,
  permissions,
  isLoading = false,
  error = null,
  onCreateRole,
  onUpdateRole,
  onDeleteRole,
  onCreatePermission,
  onUpdatePermission,
  onDeletePermission,
}: RbacTabProps) {
  // Role Modal
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<AdminRoleItem | null>(null);
  const [roleName, setRoleName] = useState('');
  const [roleMaxMembers, setRoleMaxMembers] = useState<string>('');
  const [rolePermissions, setRolePermissions] = useState<string[]>([]);
  const [isSavingRole, setIsSavingRole] = useState(false);

  // Permission Modal
  const [permModalOpen, setPermModalOpen] = useState(false);
  const [editingPerm, setEditingPerm] = useState<AdminPermissionItem | null>(null);
  const [permAction, setPermAction] = useState('');
  const [permResource, setPermResource] = useState('');
  const [isSavingPerm, setIsSavingPerm] = useState(false);

  const openAddRole = () => {
    setEditingRole(null);
    setRoleName('');
    setRoleMaxMembers('');
    setRolePermissions([]);
    setRoleModalOpen(true);
  };

  const openEditRole = (role: AdminRoleItem) => {
    setEditingRole(role);
    setRoleName(role.name);
    setRoleMaxMembers(role.maxMembers !== null ? String(role.maxMembers) : '');
    setRolePermissions([]);
    setRoleModalOpen(true);
  };

  const handleSaveRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleName.trim()) return;
    setIsSavingRole(true);
    const maxVal = roleMaxMembers.trim() ? Number(roleMaxMembers) : null;
    const ok = editingRole
      ? await onUpdateRole(editingRole.id, roleName, maxVal, rolePermissions)
      : await onCreateRole(roleName, maxVal);
    setIsSavingRole(false);
    if (ok) setRoleModalOpen(false);
  };

  const openAddPerm = () => {
    setEditingPerm(null);
    setPermAction('READ');
    setPermResource('ANIME_DATA');
    setPermModalOpen(true);
  };

  const openEditPerm = (perm: AdminPermissionItem) => {
    setEditingPerm(perm);
    setPermAction(perm.action);
    setPermResource(perm.resource);
    setPermModalOpen(true);
  };

  const handleSavePerm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!permAction.trim() || !permResource.trim()) return;
    setIsSavingPerm(true);
    const ok = editingPerm
      ? await onUpdatePermission(editingPerm.id, permAction, permResource)
      : await onCreatePermission(permAction, permResource);
    setIsSavingPerm(false);
    if (ok) setPermModalOpen(false);
  };

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h1" sx={{ fontSize: '1.5rem', fontWeight: 800, color: '#FFFFFF', mb: 0.5 }}>
          Phân Quyền RBAC (Roles & Permissions)
        </Typography>
        <Typography sx={{ fontSize: '0.8125rem', color: '#8C8C8C' }}>
          Quản lý Vai trò (`/api/v1/roles/*`) và Quyền hạn (`/api/v1/permissions/*`) từ `auth-service` (yêu cầu tài khoản có quyền `ADMIN`).
        </Typography>
      </Box>

      {error && (
        <Alert severity="warning" sx={{ mb: 3, bgcolor: '#221a10', color: '#ffcc80', border: '1px solid #ed6c02' }}>
          Không tải được dữ liệu RBAC ({error}). Hãy đăng nhập bằng tài khoản ADMIN.
        </Alert>
      )}

      {isLoading ? (
        <Box sx={{ py: 6, textAlign: 'center' }}>
          <CircularProgress size={32} sx={{ color: '#E5232F' }} />
        </Box>
      ) : (
        <Grid container spacing={3}>
          {/* ROLES */}
          <Grid size={{ xs: 12, lg: 6 }}>
            <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                <ShieldIcon sx={{ color: '#E5232F' }} />
                <Typography sx={{ fontWeight: 800, fontSize: '1.0625rem' }}>
                  Vai Trò ({roles.length})
                </Typography>
              </Stack>
              <MuiButton
                size="small"
                variant="contained"
                startIcon={<AddIcon />}
                onClick={openAddRole}
                sx={{ bgcolor: '#E5232F', fontWeight: 700, '&:hover': { bgcolor: '#C41D27' } }}
              >
                Thêm Role
              </MuiButton>
            </Stack>

            <TableContainer
              component={Paper}
              sx={{ backgroundColor: '#141414', border: '1px solid #2A2A2A', borderRadius: '12px' }}
            >
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ backgroundColor: '#1A1A1A' }}>
                    <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.75rem' }}>TÊN ROLE</TableCell>
                    <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.75rem', textAlign: 'center' }}>MAX MEMBERS</TableCell>
                    <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.75rem', textAlign: 'center' }}>THAO TÁC</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {roles.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} sx={{ py: 4, textAlign: 'center', color: '#8C8C8C' }}>
                        Chưa có Role nào.
                      </TableCell>
                    </TableRow>
                  ) : (
                    roles.map((r) => (
                      <TableRow key={r.id} sx={{ borderBottom: '1px solid #1F1F1F' }}>
                        <TableCell>
                          <Chip
                            label={r.name}
                            size="small"
                            sx={{
                              bgcolor: r.name === 'ADMIN' ? 'rgba(229,35,47,0.15)' : '#1F1F1F',
                              color: r.name === 'ADMIN' ? '#E5232F' : '#FFFFFF',
                              fontWeight: 700,
                            }}
                          />
                        </TableCell>
                        <TableCell sx={{ textAlign: 'center', color: '#CCCCCC' }}>
                          {r.maxMembers ?? 'Không giới hạn'}
                        </TableCell>
                        <TableCell sx={{ textAlign: 'center' }}>
                          <Tooltip title="Sửa role">
                            <IconButton size="small" onClick={() => openEditRole(r)} sx={{ color: '#8C8C8C', '&:hover': { color: '#3498DB' } }}>
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Xóa role">
                            <IconButton size="small" onClick={() => onDeleteRole(r.id)} sx={{ color: '#8C8C8C', '&:hover': { color: '#E5232F' } }}>
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Grid>

          {/* PERMISSIONS */}
          <Grid size={{ xs: 12, lg: 6 }}>
            <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                <VpnKeyIcon sx={{ color: '#3498DB' }} />
                <Typography sx={{ fontWeight: 800, fontSize: '1.0625rem' }}>
                  Quyền Hạn ({permissions.length})
                </Typography>
              </Stack>
              <MuiButton
                size="small"
                variant="contained"
                startIcon={<AddIcon />}
                onClick={openAddPerm}
                sx={{ bgcolor: '#3498DB', fontWeight: 700, '&:hover': { bgcolor: '#2980B9' } }}
              >
                Thêm Permission
              </MuiButton>
            </Stack>

            <TableContainer
              component={Paper}
              sx={{ backgroundColor: '#141414', border: '1px solid #2A2A2A', borderRadius: '12px' }}
            >
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ backgroundColor: '#1A1A1A' }}>
                    <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.75rem' }}>RESOURCE</TableCell>
                    <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.75rem' }}>ACTION</TableCell>
                    <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.75rem', textAlign: 'center' }}>THAO TÁC</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {permissions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} sx={{ py: 4, textAlign: 'center', color: '#8C8C8C' }}>
                        Chưa có Permission nào.
                      </TableCell>
                    </TableRow>
                  ) : (
                    permissions.map((p) => (
                      <TableRow key={p.id} sx={{ borderBottom: '1px solid #1F1F1F' }}>
                        <TableCell sx={{ color: '#FFFFFF', fontFamily: 'monospace', fontSize: '0.8125rem' }}>
                          {p.resource}
                        </TableCell>
                        <TableCell>
                          <Chip label={p.action} size="small" sx={{ bgcolor: '#1F1F1F', color: '#2ECC71', fontWeight: 700 }} />
                        </TableCell>
                        <TableCell sx={{ textAlign: 'center' }}>
                          <Tooltip title="Sửa permission">
                            <IconButton size="small" onClick={() => openEditPerm(p)} sx={{ color: '#8C8C8C', '&:hover': { color: '#3498DB' } }}>
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Xóa permission">
                            <IconButton size="small" onClick={() => onDeletePermission(p.id)} sx={{ color: '#8C8C8C', '&:hover': { color: '#E5232F' } }}>
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Grid>
        </Grid>
      )}

      {/* Role Modal */}
      <Dialog
        open={roleModalOpen}
        onClose={() => setRoleModalOpen(false)}
        maxWidth="xs"
        fullWidth
        slotProps={{
          paper: {
            sx: { backgroundColor: '#141414', border: '1px solid #2A2A2A', borderRadius: '12px', color: '#FFFFFF' },
          },
        }}
      >
        <form onSubmit={handleSaveRole}>
          <DialogTitle sx={{ borderBottom: '1px solid #1F1F1F', fontWeight: 800 }}>
            {editingRole ? 'Cập Nhật Role' : 'Tạo Role Mới'}
          </DialogTitle>
          <DialogContent sx={{ py: 3 }}>
            <Stack spacing={2.5} sx={{ pt: 1 }}>
              <TextField
                fullWidth
                required
                size="small"
                label="Tên Role (VD: ADMIN, MODERATOR)"
                value={roleName}
                onChange={(e) => setRoleName(e.target.value)}
                sx={{ '& .MuiOutlinedInput-root': { backgroundColor: '#1F1F1F', border: '1px solid #2A2A2A' } }}
              />
              <TextField
                fullWidth
                type="number"
                size="small"
                label="Số thành viên tối đa (bỏ trống nếu không giới hạn)"
                value={roleMaxMembers}
                onChange={(e) => setRoleMaxMembers(e.target.value)}
                sx={{ '& .MuiOutlinedInput-root': { backgroundColor: '#1F1F1F', border: '1px solid #2A2A2A' } }}
              />
              {editingRole && (
                <FormControl fullWidth size="small">
                  <InputLabel sx={{ color: '#8C8C8C' }}>Gán Permissions</InputLabel>
                  <Select
                    multiple
                    value={rolePermissions}
                    onChange={(e) => {
                      const v = e.target.value;
                      setRolePermissions(typeof v === 'string' ? v.split(',') : v);
                    }}
                    input={<OutlinedInput label="Gán Permissions" />}
                    sx={{ backgroundColor: '#1F1F1F', border: '1px solid #2A2A2A' }}
                  >
                    {permissions.map((p) => (
                      <MenuItem key={p.id} value={p.id}>
                        {p.resource}:{p.action}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            </Stack>
          </DialogContent>
          <DialogActions sx={{ borderTop: '1px solid #1F1F1F', px: 3, py: 2 }}>
            <MuiButton onClick={() => setRoleModalOpen(false)} sx={{ color: '#8C8C8C' }} disabled={isSavingRole}>
              Hủy
            </MuiButton>
            <MuiButton type="submit" variant="contained" disabled={isSavingRole} sx={{ bgcolor: '#E5232F', fontWeight: 700 }}>
              {isSavingRole ? 'Đang lưu...' : 'Lưu'}
            </MuiButton>
          </DialogActions>
        </form>
      </Dialog>

      {/* Permission Modal */}
      <Dialog
        open={permModalOpen}
        onClose={() => setPermModalOpen(false)}
        maxWidth="xs"
        fullWidth
        slotProps={{
          paper: {
            sx: { backgroundColor: '#141414', border: '1px solid #2A2A2A', borderRadius: '12px', color: '#FFFFFF' },
          },
        }}
      >
        <form onSubmit={handleSavePerm}>
          <DialogTitle sx={{ borderBottom: '1px solid #1F1F1F', fontWeight: 800 }}>
            {editingPerm ? 'Cập Nhật Permission' : 'Tạo Permission Mới'}
          </DialogTitle>
          <DialogContent sx={{ py: 3 }}>
            <Stack spacing={2.5} sx={{ pt: 1 }}>
              <TextField
                fullWidth
                required
                size="small"
                label="Resource (VD: ANIME_DATA, USER_DATA)"
                value={permResource}
                onChange={(e) => setPermResource(e.target.value)}
                sx={{ '& .MuiOutlinedInput-root': { backgroundColor: '#1F1F1F', border: '1px solid #2A2A2A' } }}
              />
              <TextField
                fullWidth
                required
                size="small"
                label="Action (VD: READ, WRITE, DELETE)"
                value={permAction}
                onChange={(e) => setPermAction(e.target.value)}
                sx={{ '& .MuiOutlinedInput-root': { backgroundColor: '#1F1F1F', border: '1px solid #2A2A2A' } }}
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ borderTop: '1px solid #1F1F1F', px: 3, py: 2 }}>
            <MuiButton onClick={() => setPermModalOpen(false)} sx={{ color: '#8C8C8C' }} disabled={isSavingPerm}>
              Hủy
            </MuiButton>
            <MuiButton type="submit" variant="contained" disabled={isSavingPerm} sx={{ bgcolor: '#3498DB', fontWeight: 700 }}>
              {isSavingPerm ? 'Đang lưu...' : 'Lưu'}
            </MuiButton>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
}
