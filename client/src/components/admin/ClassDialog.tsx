import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Button,
  Grid,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from '@mui/material';

const ClassDialog = ({ open, onClose, onSave, item, academicYears, teachers }) => {
  const [formData, setFormData] = useState({
    name: '',
    academic_year_id: '',
    main_teacher_id: '',
  });

  const isEditMode = item !== null;

  useEffect(() => {
    if (isEditMode) {
      setFormData({
        name: item.name || '',
        academic_year_id: item.academic_year_id || '',
        main_teacher_id: item.main_teacher_id || '',
      });
    } else {
      setFormData({ name: '', academic_year_id: '', main_teacher_id: '' });
    }
  }, [item, open]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    onSave(formData);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{isEditMode ? 'Редактировать класс' : 'Создать класс'}</DialogTitle>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12}>
            <TextField
              autoFocus
              name="name"
              label="Название класса (например, 9А)"
              type="text"
              fullWidth
              variant="outlined"
              value={formData.name}
              onChange={handleChange}
            />
          </Grid>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel>Учебный год</InputLabel>
              <Select
                name="academic_year_id"
                value={formData.academic_year_id}
                label="Учебный год"
                onChange={handleChange}
              >
                {academicYears.map((year) => (
                  <MenuItem key={year.id} value={year.id}>
                    {year.year_name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel>Классный руководитель</InputLabel>
              <Select
                name="main_teacher_id"
                value={formData.main_teacher_id}
                label="Классный руководитель"
                onChange={handleChange}
              >
                {teachers.map((teacher) => (
                  <MenuItem key={teacher.id} value={teacher.id}>
                    {`${teacher.last_name} ${teacher.first_name}`}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Отмена</Button>
        <Button onClick={handleSave} variant="contained">Сохранить</Button>
      </DialogActions>
    </Dialog>
  );
};

export default ClassDialog;
