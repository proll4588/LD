import { useState, useEffect, useCallback } from 'react';
import { Box, Typography, Button, IconButton } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import type { GridColDef } from '@mui/x-data-grid';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { getAcademicYears, createAcademicYear, updateAcademicYear, deleteAcademicYear } from '../../services/academicYearService';
import AcademicYearDialog from '../../components/admin/AcademicYearDialog';

const AdminAcademicYearsPage = () => {
  const [items, setItems] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const fetchItems = useCallback(async () => {
    try {
      const data = await getAcademicYears();
      setItems(data);
    } catch (error) {
      console.error('Failed to fetch academic years', error);
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const handleOpenCreate = () => {
    setEditingItem(null);
    setDialogOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingItem(null);
  };

  const handleSave = async (data) => {
    try {
      if (editingItem) {
        await updateAcademicYear(editingItem.id, data);
      } else {
        await createAcademicYear(data);
      }
      fetchItems();
      handleCloseDialog();
    } catch (error) {
      console.error('Failed to save academic year', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Вы уверены, что хотите удалить этот учебный год?')) {
      try {
        await deleteAcademicYear(id);
        fetchItems();
      } catch (error) {
        console.error('Failed to delete academic year', error);
      }
    }
  };

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 90 },
    { field: 'year_name', headerName: 'Название', width: 200 },
    {
      field: 'start_date',
      headerName: 'Дата начала',
      width: 150,
      renderCell: (params) => {
        const dateString = params.row.start_date;
        if (!dateString) return '';
        try {
          const date = new Date(dateString);
          const day = String(date.getDate()).padStart(2, '0');
          const month = String(date.getMonth() + 1).padStart(2, '0'); // Month is 0-indexed
          const year = date.getFullYear();
          return `${day}.${month}.${year}`;
        } catch (e) {
          return '';
        }
      },
    },
    {
      field: 'end_date',
      headerName: 'Дата окончания',
      width: 150,
      renderCell: (params) => {
        const dateString = params.row.end_date;
        if (!dateString) return '';
        try {
          const date = new Date(dateString);
          const day = String(date.getDate()).padStart(2, '0');
          const month = String(date.getMonth() + 1).padStart(2, '0'); // Month is 0-indexed
          const year = date.getFullYear();
          return `${day}.${month}.${year}`;
        } catch (e) {
          return '';
        }
      },
    },
    {
      field: 'actions',
      headerName: 'Действия',
      width: 120,
      sortable: false,
      renderCell: (params) => (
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
    <Box sx={{ height: 600, width: '100%' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h4">
          Управление учебными годами
        </Typography>
        <Button variant="contained" onClick={handleOpenCreate}>
          Создать год
        </Button>
      </Box>
      <DataGrid
        rows={items}
        columns={columns}
        checkboxSelection
        disableRowSelectionOnClick
      />
      <AcademicYearDialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        onSave={handleSave}
        item={editingItem}
      />
    </Box>
  );
};

export default AdminAcademicYearsPage;
