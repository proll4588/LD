import { useState, useEffect, useCallback } from 'react';
import { Box, Typography, Button, IconButton, Card } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import type { GridColDef, GridRenderCellParams } from '@mui/x-data-grid';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { getSubjects, createSubject, updateSubject, deleteSubject } from '../../services/subjectService';
import type { CreateSubjectPayload, UpdateSubjectPayload } from '../../services/subjectService';
import SubjectDialog from '../../components/admin/SubjectDialog';
import type { Subject } from '../../types/models';

const AdminSubjectsPage = () => {
  const [items, setItems] = useState<Subject[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Subject | null>(null);

  const fetchItems = useCallback(async () => {
    try {
      const data = await getSubjects();
      setItems(data);
    } catch (error) {
      console.error('Failed to fetch subjects', error);
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const handleOpenCreate = () => {
    setEditingItem(null);
    setDialogOpen(true);
  };

  const handleOpenEdit = (item: Subject) => {
    setEditingItem(item);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingItem(null);
  };

  const handleSave = async (data: CreateSubjectPayload | UpdateSubjectPayload) => {
    try {
      if (editingItem) {
        await updateSubject(editingItem.id, data as UpdateSubjectPayload);
      } else {
        await createSubject(data as CreateSubjectPayload);
      }
      fetchItems();
      handleCloseDialog();
    } catch (error) {
      console.error('Failed to save subject', error);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Вы уверены, что хотите удалить этот предмет?')) {
      try {
        await deleteSubject(id);
        fetchItems();
      } catch (error) {
        console.error('Failed to delete subject', error);
      }
    }
  };

  const columns: GridColDef<Subject>[] = [
    { field: 'id', headerName: 'ID', width: 90 },
    { field: 'name', headerName: 'Название', flex: 1 },
    {
      field: 'actions',
      headerName: 'Действия',
      width: 120,
      sortable: false,
      renderCell: (params: GridRenderCellParams<Subject>) => (
        <>
          <IconButton onClick={() => handleOpenEdit(params.row)}>
            <EditIcon />
          </IconButton>
          <IconButton onClick={() => handleDelete(params.row.id)}>
            <DeleteIcon />
          </IconButton>
        </>
      ),
    },
  ];

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight={600}>
          Управление предметами
        </Typography>
        <Button variant="contained" onClick={handleOpenCreate}>
          Создать предмет
        </Button>
      </Box>
      <Card>
        <Box sx={{ height: 600, width: '100%' }}>
          <DataGrid
            rows={items}
            columns={columns}
            checkboxSelection
            disableRowSelectionOnClick
            sx={{
              border: 'none',
              '& .MuiDataGrid-cell': {
                borderBottom: '1px solid rgba(224, 224, 224, 0.5)',
              },
            }}
          />
        </Box>
      </Card>
      <SubjectDialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        onSave={handleSave}
        item={editingItem}
      />
    </Box>
  );
};

export default AdminSubjectsPage;