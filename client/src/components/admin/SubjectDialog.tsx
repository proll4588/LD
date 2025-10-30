import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Button,
} from '@mui/material';

const SubjectDialog = ({ open, onClose, onSave, item }) => {
  const [name, setName] = useState('');

  const isEditMode = item !== null;

  useEffect(() => {
    if (isEditMode) {
      setName(item.name || '');
    } else {
      setName('');
    }
  }, [item, open]);

  const handleSave = () => {
    onSave({ name });
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{isEditMode ? 'Редактировать предмет' : 'Создать предмет'}</DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          margin="dense"
          name="name"
          label="Название предмета"
          type="text"
          fullWidth
          variant="outlined"
          value={name}
          onChange={(e) => setName(e.target.value)}
          sx={{ mt: 1 }}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Отмена</Button>
        <Button onClick={handleSave} variant="contained">Сохранить</Button>
      </DialogActions>
    </Dialog>
  );
};

export default SubjectDialog;
