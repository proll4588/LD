import { useEffect, useState, useMemo } from 'react';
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
} from '@mui/material';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import RemoveCircleIcon from '@mui/icons-material/RemoveCircle';
import { getUsers } from '../../services/userService';
import { getEnrolledStudents, enrollStudent, unenrollStudent } from '../../services/classService';

const EnrollmentDialog = ({ open, onClose, classItem }) => {
  const [enrolled, setEnrolled] = useState([]);
  const [allStudents, setAllStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchStudents = async () => {
    if (!classItem) return;
    setIsLoading(true);
    try {
      const [enrolledData, usersData] = await Promise.all([
        getEnrolledStudents(classItem.id),
        getUsers(),
      ]);
      setEnrolled(enrolledData.map(e => e.student));
      setAllStudents(usersData.filter(u => u.role === 'student'));
    } catch (error) {
      console.error('Failed to fetch students', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      fetchStudents();
    }
  }, [open, classItem]);

  const availableStudents = useMemo(() => {
    const enrolledIds = new Set(enrolled.map(s => s.id));
    return allStudents.filter(s => !enrolledIds.has(s.id));
  }, [allStudents, enrolled]);

  const handleEnroll = async (studentId) => {
    try {
      await enrollStudent(classItem.id, studentId);
      fetchStudents(); // Refresh lists
    } catch (error) {
      console.error('Failed to enroll student', error);
    }
  };

  const handleUnenroll = async (studentId) => {
    try {
      await unenrollStudent(classItem.id, studentId);
      fetchStudents(); // Refresh lists
    } catch (error) {
      console.error('Failed to unenroll student', error);
    }
  };

  const renderStudentList = (students, action) => (
    <List dense>
      {students.map(student => (
        <ListItem
          key={student.id}
          secondaryAction={
            <IconButton edge="end" onClick={() => action.handler(student.id)}>
              {action.icon}
            </IconButton>
          }
        >
          <ListItemText primary={`${student.last_name} ${student.first_name}`} />
        </ListItem>
      ))}
    </List>
  );

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Управление учениками в классе "{classItem?.name}"</DialogTitle>
      <DialogContent>
        {isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}><CircularProgress /></Box>
        ) : (
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <Typography variant="h6">Доступны для зачисления</Typography>
              {renderStudentList(availableStudents, { handler: handleEnroll, icon: <AddCircleIcon color="success" /> })}
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="h6">Учатся в классе</Typography>
              {renderStudentList(enrolled, { handler: handleUnenroll, icon: <RemoveCircleIcon color="error" /> })}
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

export default EnrollmentDialog;
