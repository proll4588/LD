import { useState, useEffect } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    CircularProgress,
    Box,
    Alert,
} from "@mui/material";
import type { Announcement, Class } from "../../types/models";
import {
    createAnnouncement,
    updateAnnouncement,
} from "../../services/announcementService";
import { getClasses } from "../../services/classService";

interface AnnouncementDialogProps {
    open: boolean;
    onClose: () => void;
    onSave: () => void;
    announcement?: Announcement | null;
}

const AnnouncementDialog: React.FC<AnnouncementDialogProps> = ({
    open,
    onClose,
    onSave,
    announcement,
}) => {
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [targetClassId, setTargetClassId] = useState<number | null | "">("");
    const [classes, setClasses] = useState<Class[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const isEditMode = !!announcement;

    useEffect(() => {
        if (open) {
            // Fetch classes when dialog opens
            getClasses()
                .then(setClasses)
                .catch((err) => {
                    console.error("Failed to fetch classes", err);
                    setError("Не удалось загрузить список классов.");
                });

            if (isEditMode && announcement) {
                setTitle(announcement.title);
                setContent(announcement.content);
                setTargetClassId(announcement.target_class_id || "");
            } else {
                setTitle("");
                setContent("");
                setTargetClassId("");
            }
        }
    }, [open, isEditMode, announcement]);

    const handleSubmit = async () => {
        if (!title || !content) {
            setError("Заголовок и содержание не могут быть пустыми.");
            return;
        }

        setLoading(true);
        setError(null);
        try {
            const payload = {
                title,
                content,
                target_class_id:
                    targetClassId === "" ? null : (targetClassId as number),
            };

            if (isEditMode && announcement) {
                await updateAnnouncement(announcement.id, payload);
            } else {
                await createAnnouncement(payload);
            }
            onSave();
            onClose();
        } catch (err) {
            console.error("Failed to save announcement", err);
            setError("Не удалось сохранить объявление.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                {isEditMode ? "Редактировать объявление" : "Создать объявление"}
            </DialogTitle>
            <DialogContent>
                {loading && (
                    <Box sx={{ display: "flex", justifyContent: "center" }}>
                        <CircularProgress />
                    </Box>
                )}
                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                )}
                <TextField
                    autoFocus
                    margin="dense"
                    label="Заголовок"
                    type="text"
                    fullWidth
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    sx={{ mb: 2 }}
                />
                <TextField
                    margin="dense"
                    label="Содержание"
                    type="text"
                    fullWidth
                    multiline
                    rows={4}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    sx={{ mb: 2 }}
                />
                <FormControl fullWidth margin="dense">
                    <InputLabel>Целевой класс (опционально)</InputLabel>
                    <Select
                        value={targetClassId}
                        label="Целевой класс (опционально)"
                        onChange={(e) =>
                            setTargetClassId(e.target.value as number | "")
                        }
                    >
                        <MenuItem value="">-- Для всех классов --</MenuItem>
                        {classes.map((cls) => (
                            <MenuItem key={cls.id} value={cls.id}>
                                {cls.name}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Отмена</Button>
                <Button
                    onClick={handleSubmit}
                    variant="contained"
                    disabled={loading}
                >
                    {isEditMode ? "Сохранить изменения" : "Создать"}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default AnnouncementDialog;
