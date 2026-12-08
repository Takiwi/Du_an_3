'use client';

import React, { useState } from 'react';
import {
  Box,
  Button as MuiButton,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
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
import SearchIcon from '@mui/icons-material/Search';
import { AdminAnimeItem, AdminFranchiseItem } from '../../types/admin.types';

interface FranchisesTabProps {
  franchises: AdminFranchiseItem[];
  animes: AdminAnimeItem[];
  isSearching?: boolean;
  onLookupFranchise: (id: string) => Promise<void>;
  onCreateFranchise: (name: string, description: string, animeIds: string[]) => Promise<boolean>;
  onUpdateFranchise: (
    id: string,
    name: string,
    description: string,
    animeIds: string[]
  ) => Promise<boolean>;
  onDeleteFranchise: (id: string) => void;
}

export function FranchisesTab({
  franchises,
  animes,
  isSearching = false,
  onLookupFranchise,
  onCreateFranchise,
  onUpdateFranchise,
  onDeleteFranchise,
}: FranchisesTabProps) {
  const [lookupId, setLookupId] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminFranchiseItem | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedAnimeIds, setSelectedAnimeIds] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const animeTitleMap = new Map(animes.map((a) => [a.id, a.title]));

  const openAdd = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setSelectedAnimeIds([]);
    setModalOpen(true);
  };

  const openEdit = (f: AdminFranchiseItem) => {
    setEditing(f);
    setName(f.name);
    setDescription(f.description || '');
    setSelectedAnimeIds(f.animeIds);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setIsSubmitting(true);
    const ok = editing
      ? await onUpdateFranchise(editing.id, name, description, selectedAnimeIds)
      : await onCreateFranchise(name, description, selectedAnimeIds);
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
            Quản Lý Franchise (Chuỗi Phần Phim)
          </Typography>
          <Typography sx={{ fontSize: '0.8125rem', color: '#8C8C8C' }}>
            Tra cứu theo UUID, tạo mới, cập nhật liên kết anime hoặc xóa Franchise (`/api/v1/franchise/*`).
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
          Tạo Franchise Mới
        </MuiButton>
      </Stack>

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        sx={{
          p: 2,
          mb: 3,
          borderRadius: '10px',
          backgroundColor: '#141414',
          border: '1px solid #2A2A2A',
        }}
      >
        <TextField
          fullWidth
          size="small"
          placeholder="Nhập UUID Franchise cần tải từ GET /api/v1/franchise/:id..."
          value={lookupId}
          onChange={(e) => setLookupId(e.target.value)}
          sx={{
            '& .MuiOutlinedInput-root': {
              backgroundColor: '#1F1F1F',
              border: '1px solid #2A2A2A',
              fontFamily: 'monospace',
              fontSize: '0.8125rem',
            },
          }}
        />
        <MuiButton
          variant="outlined"
          disabled={isSearching || !lookupId.trim()}
          startIcon={<SearchIcon />}
          onClick={() => onLookupFranchise(lookupId)}
          sx={{ color: '#fff', borderColor: '#3A3A3A', whiteSpace: 'nowrap' }}
        >
          {isSearching ? 'Đang tải...' : 'Tra Cứu'}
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
              <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.75rem' }}>TÊN FRANCHISE</TableCell>
              <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.75rem' }}>UUID</TableCell>
              <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.75rem' }}>ANIME LIÊN KẾT</TableCell>
              <TableCell sx={{ color: '#8C8C8C', fontWeight: 700, fontSize: '0.75rem', textAlign: 'center', width: 120 }}>THAO TÁC</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {franchises.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} sx={{ py: 5, textAlign: 'center', color: '#8C8C8C' }}>
                  Chưa có Franchise nào được tải. Hãy tra cứu bằng UUID hoặc tạo Franchise mới.
                </TableCell>
              </TableRow>
            ) : (
              franchises.map((f) => (
                <TableRow key={f.id} sx={{ borderBottom: '1px solid #1F1F1F' }}>
                  <TableCell sx={{ color: '#FFFFFF', fontWeight: 700 }}>{f.name}</TableCell>
                  <TableCell sx={{ color: '#6B6B6B', fontSize: '0.75rem', fontFamily: 'monospace' }}>{f.id}</TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap', gap: 0.5 }}>
                      {f.animeIds.map((aid) => (
                        <Chip
                          key={aid}
                          label={animeTitleMap.get(aid) || aid.slice(0, 8)}
                          size="small"
                          sx={{ bgcolor: '#1F1F1F', color: '#CCCCCC', border: '1px solid #2A2A2A' }}
                        />
                      ))}
                    </Stack>
                  </TableCell>
                  <TableCell sx={{ textAlign: 'center' }}>
                    <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'center' }}>
                      <Tooltip title="Chỉnh sửa franchise">
                        <IconButton size="small" onClick={() => openEdit(f)} sx={{ color: '#8C8C8C', '&:hover': { color: '#3498DB' } }}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Xóa franchise">
                        <IconButton size="small" onClick={() => onDeleteFranchise(f.id)} sx={{ color: '#8C8C8C', '&:hover': { color: '#E5232F' } }}>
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
            {editing ? 'Chỉnh Sửa Franchise' : 'Tạo Franchise Mới'}
          </DialogTitle>
          <DialogContent sx={{ py: 3 }}>
            <Stack spacing={2.5} sx={{ pt: 1 }}>
              <TextField
                fullWidth
                required
                size="small"
                label="Tên Franchise"
                value={name}
                onChange={(e) => setName(e.target.value)}
                sx={{ '& .MuiOutlinedInput-root': { backgroundColor: '#1F1F1F', border: '1px solid #2A2A2A' } }}
              />
              <TextField
                fullWidth
                multiline
                rows={3}
                size="small"
                label="Mô tả"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                sx={{ '& .MuiOutlinedInput-root': { backgroundColor: '#1F1F1F', border: '1px solid #2A2A2A' } }}
              />
              <FormControl fullWidth size="small">
                <InputLabel sx={{ color: '#8C8C8C' }}>Danh sách Anime thuộc Franchise</InputLabel>
                <Select
                  multiple
                  value={selectedAnimeIds}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSelectedAnimeIds(typeof val === 'string' ? val.split(',') : val);
                  }}
                  input={<OutlinedInput label="Danh sách Anime thuộc Franchise" />}
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((id) => (
                        <Chip
                          key={id}
                          label={animeTitleMap.get(id) || id}
                          size="small"
                          sx={{ bgcolor: '#E5232F', color: '#fff', height: 22 }}
                        />
                      ))}
                    </Box>
                  )}
                  sx={{ backgroundColor: '#1F1F1F', border: '1px solid #2A2A2A' }}
                >
                  {animes.map((a) => (
                    <MenuItem key={a.id} value={a.id}>
                      {a.title}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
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
