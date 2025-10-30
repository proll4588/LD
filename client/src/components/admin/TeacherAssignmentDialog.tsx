import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Button,
  Grid,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Typography,
  CircularProgress,
  Box,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import { getUsers } from '../../services/userService';
import { getSubjects } from '../../services/subjectService';
import { getAssignedTeachers, assignTeacher, unassignTeacher } from '../../services/classService';

const TeacherAssignmentDialog = ({ open, onClose, classItem }) => {
  const [assignments, setAssignments] = useState([]);
  const [allTeachers, setAllTeachers] = useState([]);
  const [allSubjects, setAllSubjects] = useState([]);
  const [newAssignment, setNewAssignment] = useState({ teacher_id: '', subject_id: '' });
  const [isLoading, setIsLoading] = useState(false);

  const fetchData = async () => {
    if (!classItem) return;
    setIsLoading(true);
    try {
      const [assignedData, usersData, subjectsData] = await Promise.all([
        getAssignedTeachers(classItem.id),
        getUsers(),
        getSubjects(),
      ]);
      setAssignments(assignedData);
      setAllTeachers(usersData.filter(u => u.role === 'teacher'));
      setAllSubjects(subjectsData);
    } catch (error) {
      console.error('Failed to fetch data', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      fetchData();
    }
  }, [open, classItem]);

  const handleAssign = async () => {
    if (!newAssignment.teacher_id || !newAssignment.subject_id) return;
    try {
      await assignTeacher(classItem.id, newAssignment.teacher_id, newAssignment.subject_id);
      setNewAssignment({ teacher_id: '', subject_id: '' });
      fetchData(); // Refresh list
    } catch (error) {
      console.error('Failed to assign teacher', error);
    }
  };

  const handleUnassign = async (assignmentId) => {
    try {
      await unassignTeacher(classItem.id, assignmentId);
      fetchData(); // Refresh list
    } catch (error) {
      console.error('Failed to unassign teacher', error);
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setNewAssignment(prev => ({ ...prev, [name]: value }));
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Управление учителями в классе "{classItem?.name}"</DialogTitle>
      <DialogContent>
        {isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}><CircularProgress /></Box>
        ) : (
          <Grid container spacing={4} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <Typography variant="h6">Новое назначение</Typography>
              <FormControl fullWidth sx={{ mt: 2 }}>
                <InputLabel>Учитель</InputLabel>
                <Select name="teacher_id" value={newAssignment.teacher_id} label="Учитель" onChange={handleFormChange}>
                  {allTeachers.map(t => <MenuItem key={t.id} value={t.id}>{`${t.last_name} ${t.first_name}`}</MenuItem>)}
                </Select>
              </FormControl>
              <FormControl fullWidth sx={{ mt: 2 }}>
                <InputLabel>Предмет</InputLabel>
                <Select name="subject_id" value={newAssignment.subject_id} label="Предмет" onChange={handleFormChange}>
                  {allSubjects.map(s => <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>)}
                </Select>
              </FormControl>
              <Button variant="contained" sx={{ mt: 2 }} onClick={handleAssign}>Назначить</Button>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="h6">Текущие назначения</Typography>
              <List dense>
                {assignments.map(ass => (
                  <ListItem
                    key={ass.id}
                    secondaryAction={
                      <IconButton edge="end" onClick={() => handleUnassign(ass.id)}>
                        <DeleteIcon color="error" />
                      </IconButton>
                    }
                  >
                    <ListItemText 
                      primary={`${ass.teacher.last_name} ${ass.teacher.first_name}`}
                      secondary={ass.subject.name}
                    />
                  </ListItem>
                ))}
              </List>
            </Grid>
          </Grid>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Закрыть</Button>
      </DialogActions>
    </Dialog>
  );
};

export default TeacherAssignmentDialog;
