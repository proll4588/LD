import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Button,
} from '@mui/material';
import type { Subject } from '../../types/models';
import type { CreateSubjectPayload } from '../../services/subjectService';

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (data: CreateSubjectPayload) => void;
  item: Subject | null;
}

const SubjectDialog = ({ open, onClose, onSave, item }: Props) => {
  const [name, setName] = useState('');

  const isEditMode = item !== null;

  useEffect(() => {
    if (isEditMode && item) {
      setName(item.name || '');
    } else {
      setName('');
    }
  }, [item, open, isEditMode]);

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
