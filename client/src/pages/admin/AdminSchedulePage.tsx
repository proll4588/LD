import { useState, useEffect, useCallback } from 'react';
import { Box, Typography, Button, IconButton } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import type { GridColDef } from '@mui/x-data-grid';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { getSchedules, createSchedule, updateSchedule, deleteSchedule } from '../../services/scheduleService';
import ScheduleDialog from '../../components/admin/ScheduleDialog';

const AdminSchedulePage = () => {
  const [items, setItems] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const fetchItems = useCallback(async () => {
    try {
      const data = await getSchedules();
      setItems(data);
    } catch (error) {
      console.error('Failed to fetch schedules', error);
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
        await updateSchedule(editingItem.id, data);
      } else {
        await createSchedule(data);
      }
      fetchItems();
      handleCloseDialog();
    } catch (error) {
      console.error('Failed to save schedule', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Вы уверены, что хотите удалить этот урок из расписания?')) {
      try {
        await deleteSchedule(id);
        fetchItems();
      } catch (error) {
        console.error('Failed to delete schedule', error);
      }
    }
  };

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 70 },
    {
      field: 'lesson_date',
      headerName: 'Дата',
      width: 120,
      renderCell: (params) => params?.row?.lesson_date ? new Date(params.row.lesson_date).toLocaleDateString('ru-RU') : '',
    },
    { field: 'lesson_number', headerName: '№ урока', width: 90 },
    {
      field: 'class',
      headerName: 'Класс',
      width: 100,
      valueGetter: (params) => params?.row?.assignment?.class?.name || '',
    },
    {
      field: 'subject',
      headerName: 'Предмет',
      width: 150,
      valueGetter: (params) => params?.row?.assignment?.subject?.name || '',
    },
    {
      field: 'teacher',
      headerName: 'Учитель',
      width: 200,
      valueGetter: (params) => `${params?.row?.assignment?.teacher?.last_name || ''} ${params?.row?.assignment?.teacher?.first_name || ''}`,
    },
    { field: 'lesson_topic', headerName: 'Тема урока', flex: 1 },
    { field: 'room_number', headerName: 'Кабинет', width: 100 },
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
          Управление расписанием
        </Typography>
        <Button variant="contained" onClick={handleOpenCreate}>
          Создать урок
        </Button>
      </Box>
      <DataGrid
        rows={items}
        columns={columns}
        checkboxSelection
        disableRowSelectionOnClick
      />
      <ScheduleDialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        onSave={handleSave}
        item={editingItem}
      />
    </Box>
  );
};

export default AdminSchedulePage;