import { useState, useEffect, useCallback } from 'react';
import { Box, Typography, Button, IconButton, Card, Tooltip } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import type { GridColDef, GridRenderCellParams } from '@mui/x-data-grid';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import GroupAddIcon from '@mui/icons-material/GroupAdd';
import SchoolIcon from '@mui/icons-material/School';
import {
  getClasses,
  createClass,
  updateClass,
  deleteClass,
} from '../../services/classService';
import { getUsers } from '../../services/userService';
import { getAcademicYears } from '../../services/academicYearService';
import ClassDialog from '../../components/admin/ClassDialog';
import EnrollmentDialog from '../../components/admin/EnrollmentDialog';
import TeacherAssignmentDialog from '../../components/admin/TeacherAssignmentDialog';
import type { User, Class, AcademicYear } from '../../types/models';

const AdminClassesPage = () => {
  const [items, setItems] = useState<Class[]>([]);
  const [teachers, setTeachers] = useState<User[]>([]);
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Class | null>(null);

  const [enrollmentDialogOpen, setEnrollmentDialogOpen] = useState(false);
  const [selectedClassForEnrollment, setSelectedClassForEnrollment] = useState<Class | null>(null);

  const [teacherAssignmentDialogOpen, setTeacherAssignmentDialogOpen] = useState(false);
  const [selectedClassForTeacherAssignment, setSelectedClassForTeacherAssignment] = useState<Class | null>(null);

  const fetchItems = useCallback(async () => {
    try {
      const [classesData, usersData, academicYearsData] = await Promise.all([
        getClasses(),
        getUsers(),
        getAcademicYears(),
      ]);
      setItems(classesData);
      setTeachers(usersData.filter((user: User) => user.role === 'teacher'));
      setAcademicYears(academicYearsData);
    } catch (error) {
      console.error('Failed to fetch classes data', error);
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const handleOpenCreate = () => {
    setEditingItem(null);
    setDialogOpen(true);
  };

  const handleOpenEdit = (item: Class) => {
    setEditingItem(item);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingItem(null);
  };

  const handleSave = async (data: Omit<Class, 'id'>) => {
    try {
      if (editingItem) {
        await updateClass(editingItem.id, data);
      } else {
        await createClass(data);
      }
      fetchItems();
      handleCloseDialog();
    } catch (error) {
      console.error('Failed to save class', error);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Вы уверены, что хотите удалить этот класс?')) {
      try {
        await deleteClass(id);
        fetchItems();
      } catch (error) {
        console.error('Failed to delete class', error);
      }
    }
  };

  const handleOpenEnrollmentDialog = async (item: Class) => {
    setSelectedClassForEnrollment(item);
    setEnrollmentDialogOpen(true);
  };

  const handleCloseEnrollmentDialog = () => {
    setEnrollmentDialogOpen(false);
    setSelectedClassForEnrollment(null);
  };

  const handleOpenTeacherAssignmentDialog = async (item: Class) => {
    setSelectedClassForTeacherAssignment(item);
    setTeacherAssignmentDialogOpen(true);
  };

  const handleCloseTeacherAssignmentDialog = () => {
    setTeacherAssignmentDialogOpen(false);
    setSelectedClassForTeacherAssignment(null);
  };

  const columns: GridColDef<Class>[] = [
    { field: 'id', headerName: 'ID', width: 90 },
    { field: 'name', headerName: 'Название', width: 150 },
    {
      field: 'academic_year',
      headerName: 'Учебный год',
      width: 150,
      valueGetter: (_, row) => row.academic_year?.year_name || '',
    },
    {
      field: 'main_teacher',
      headerName: 'Классный руководитель',
      width: 200,
      valueGetter: (_, row) =>
        `${row.main_teacher?.last_name || ''} ${row.main_teacher?.first_name || ''}`,
    },
    {
      field: 'actions',
      headerName: 'Действия',
      width: 250,
      sortable: false,
      renderCell: (params: GridRenderCellParams<Class>) => (
        <>
          <Tooltip title="Редактировать класс" arrow>
            <IconButton onClick={() => handleOpenEdit(params.row)} color="primary">
              <EditIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Удалить класс" arrow>
            <IconButton onClick={() => handleDelete(params.row.id)} color="error">
              <DeleteIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Управление учениками" arrow>
            <IconButton onClick={() => handleOpenEnrollmentDialog(params.row)} color="success">
              <GroupAddIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Назначить учителей" arrow>
            <IconButton onClick={() => handleOpenTeacherAssignmentDialog(params.row)} color="secondary">
              <SchoolIcon />
            </IconButton>
          </Tooltip>
        </>
      ),
    },
  ];

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight={600}>
          Управление классами
        </Typography>
        <Button variant="contained" onClick={handleOpenCreate}>
          Создать класс
        </Button>
      </Box>
      <Card>
        <Box sx={{ height: 600, width: '100%' }}>
          <DataGrid
            rows={items}
            columns={columns}
            checkboxSelection
            disableRowSelectionOnClick
            getRowId={(row) => row.id}
            sx={{
              border: 'none',
              '& .MuiDataGrid-cell': {
                borderBottom: '1px solid rgba(224, 224, 224, 0.5)',
              },
            }}
          />
        </Box>
      </Card>
      <ClassDialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        onSave={handleSave}
        item={editingItem}
        teachers={teachers}
        academicYears={academicYears}
      />
      {selectedClassForEnrollment && (
        <EnrollmentDialog
          open={enrollmentDialogOpen}
          onClose={handleCloseEnrollmentDialog}
          classItem={selectedClassForEnrollment}
        />
      )}
      {selectedClassForTeacherAssignment && (
        <TeacherAssignmentDialog
          open={teacherAssignmentDialogOpen}
          onClose={handleCloseTeacherAssignmentDialog}
          classItem={selectedClassForTeacherAssignment}
        />
      )}
    </Box>
  );
};

export default AdminClassesPage;