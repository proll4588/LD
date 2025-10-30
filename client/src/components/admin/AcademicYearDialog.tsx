import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Button,
  Grid,
} from '@mui/material';

const AcademicYearDialog = ({ open, onClose, onSave, item }) => {
  const [formData, setFormData] = useState({
    year_name: '',
    start_date: '',
    end_date: '',
  });

  const isEditMode = item !== null;

  useEffect(() => {
    if (isEditMode) {
      setFormData({
        year_name: item.year_name || '',
        // Dates need to be formatted as YYYY-MM-DD for the input
        start_date: item.start_date ? new Date(item.start_date).toISOString().split('T')[0] : '',
        end_date: item.end_date ? new Date(item.end_date).toISOString().split('T')[0] : '',
      });
    } else {
      setFormData({ year_name: '', start_date: '', end_date: '' });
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
      <DialogTitle>{isEditMode ? 'Редактировать учебный год' : 'Создать учебный год'}</DialogTitle>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12}>
            <TextField
              autoFocus
              name="year_name"
              label="Название года (например, 2023-2024)"
              type="text"
              fullWidth
              variant="outlined"
              value={formData.year_name}
              onChange={handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              name="start_date"
              label="Дата начала"
              type="date"
              fullWidth
              InputLabelProps={{ shrink: true }}
              variant="outlined"
              value={formData.start_date}
              onChange={handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              name="end_date"
              label="Дата окончания"
              type="date"
              fullWidth
              InputLabelProps={{ shrink: true }}
              variant="outlined"
              value={formData.end_date}
              onChange={handleChange}
            />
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

export default AcademicYearDialog;
