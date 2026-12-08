'use client';

import React, { useState } from 'react';
import {
  Box,
  Button as MuiButton,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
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
import { AdminCategoryItem } from '../../types/admin.types';

interface CategoriesTabProps {
  categories: AdminCategoryItem[];
  isLoading?: boolean;
  onCreateCategory: (title: string, description: string) => Promise<boolean>;
  onUpdateCategory: (id: string, title: string, description: string) => Promise<boolean>;
  onDeleteCategory: (id: string) => void;
}

export function CategoriesTab({
  categories,
  isLoading = false,
  onCreateCategory,
  onUpdateCategory,
  onDeleteCategory,
}: CategoriesTabProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCategoryItem | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const openAdd = () => {
    setEditing(null);
    setTitle('');
    setDescription('');
    setModalOpen(true);
  };

  const openEdit = (cat: AdminCategoryItem) => {
    setEditing(cat);
    setTitle(cat.title);
    setDescription(cat.description);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setIsSubmitting(true);
    const ok = editing
      ? await onUpdateCategory(editing.id, title, description)
      : await onCreateCategory(title, description);
    setIsSubmitting(false);
    if (ok) setModalOpen(false);
  };

  return (
    <Box>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={2}
        sx={{ alignItems: { xs: 'stretch', md: 'center' }, justifyContent: 'space-between', mb: 3 }}
      >
        <Box>
          <Typography variant="h1" sx={{ fontSize: '1.5rem', fontWeight: 800, color: '#FFFFFF', mb: 0.5 }}>
            Quản Lý Thể Loại Anime ({categories.length})
          </Typography>
          <Typography sx={{ fontSize: '0.8125rem', color: '#8C8C8C' }}>
            Thêm, sửa, xóa các thể loại (Action, Romance, Isekai...) qua endpoint `/api/v1/category`.
          </Typography>
        </Box>

        <MuiButton
          variant="contained"
          startIcon={<AddIcon />}
          onClick={openAdd}
          sx={{
            height: 40,
            backgroundColor: '#E5232F',
            color: '#FFFFFF',
            fontWeight: 700,
            '&:hover': { backgroundColor: '#C41D27' },
          }}
        >
          Thêm Thể Loại
        </MuiButton>
      </Stack>

      <TableContainer
        component={Paper}
        sx={{
          backgroundColor: '#141414',
          border: '1px solid #2A2A2A',
          borderRadius: '12px',
          overflow: 'hidden',
        }}
      >
        <Table>
          <TableHead>
            <TableRow sx={{ backgroundColor: '#1A1A1A' }}>
              <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.75rem' }}>TÊN THỂ LOẠI</TableCell>
              <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.75rem' }}>MÔ TẢ</TableCell>
              <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.75rem' }}>UUID</TableCell>
              <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.75rem', textAlign: 'center', width: 120 }}>THAO TÁC</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={4} sx={{ py: 6, textAlign: 'center' }}>
                  <CircularProgress size={28} sx={{ color: '#E5232F' }} />
                </TableCell>
              </TableRow>
            ) : categories.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} sx={{ py: 5, textAlign: 'center', color: '#8C8C8C' }}>
                  Chưa có thể loại nào trong hệ thống.
                </TableCell>
              </TableRow>
            ) : (
              categories.map((cat) => (
                <TableRow key={cat.id} sx={{ borderBottom: '1px solid #1F1F1F' }}>
                  <TableCell sx={{ color: '#FFFFFF', fontWeight: 700 }}>{cat.title}</TableCell>
                  <TableCell sx={{ color: '#B3B3B3', fontSize: '0.8125rem' }}>
                    {cat.description || '—'}
                  </TableCell>
                  <TableCell sx={{ color: '#6B6B6B', fontSize: '0.75rem', fontFamily: 'monospace' }}>
                    {cat.id}
                  </TableCell>
                  <TableCell sx={{ textAlign: 'center' }}>
                    <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'center' }}>
                      <Tooltip title="Sửa thể loại">
                        <IconButton size="small" onClick={() => openEdit(cat)} sx={{ color: '#8C8C8C', '&:hover': { color: '#3498DB' } }}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Xóa thể loại">
                        <IconButton size="small" onClick={() => onDeleteCategory(cat.id)} sx={{ color: '#8C8C8C', '&:hover': { color: '#E5232F' } }}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        maxWidth="sm"
        fullWidth
        slotProps={{
          paper: {
            sx: {
              backgroundColor: '#141414',
              border: '1px solid #2A2A2A',
              borderRadius: '12px',
              color: '#FFFFFF',
            },
          },
        }}
      >
        <form onSubmit={handleSubmit}>
          <DialogTitle sx={{ borderBottom: '1px solid #1F1F1F', fontWeight: 800 }}>
            {editing ? 'Chỉnh Sửa Thể Loại' : 'Thêm Thể Loại Mới'}
          </DialogTitle>
          <DialogContent sx={{ py: 3 }}>
            <Stack spacing={2.5} sx={{ pt: 1 }}>
              <TextField
                fullWidth
                required
                size="small"
                label="Tên thể loại"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                sx={{ '& .MuiOutlinedInput-root': { backgroundColor: '#1F1F1F', border: '1px solid #2A2A2A' } }}
              />
              <TextField
                fullWidth
                multiline
                rows={3}
                size="small"
                label="Mô tả (tùy chọn)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                sx={{ '& .MuiOutlinedInput-root': { backgroundColor: '#1F1F1F', border: '1px solid #2A2A2A' } }}
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ borderTop: '1px solid #1F1F1F', px: 3, py: 2 }}>
            <MuiButton onClick={() => setModalOpen(false)} sx={{ color: '#8C8C8C' }} disabled={isSubmitting}>
              Hủy
            </MuiButton>
            <MuiButton
              type="submit"
              variant="contained"
              disabled={isSubmitting}
              sx={{ backgroundColor: '#E5232F', fontWeight: 700, '&:hover': { backgroundColor: '#C41D27' } }}
            >
              {isSubmitting ? 'Đang lưu...' : 'Lưu'}
            </MuiButton>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
}
