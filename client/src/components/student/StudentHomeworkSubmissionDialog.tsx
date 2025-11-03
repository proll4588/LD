import { useState, useEffect } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    CircularProgress,
    Alert,
    Box,
    Typography,
} from "@mui/material";
import { createOrUpdateSubmission } from "../../services/homeworkSubmissionService";
import type { Homework } from "../../types/models";

interface StudentHomeworkSubmissionDialogProps {
    open: boolean;
    onClose: () => void;
    homework: Homework | null; // The homework assignment to submit for
}

const StudentHomeworkSubmissionDialog: React.FC<
    StudentHomeworkSubmissionDialogProps
> = ({ open, onClose, homework }) => {
    const [content, setContent] = useState("");
    const [attachmentUrl, setAttachmentUrl] = useState("");
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    // TODO: Fetch existing submission if any to pre-fill fields
    // For now, assuming new submission or update from scratch

    useEffect(() => {
        if (open && homework) {
            // In a real app, you'd fetch the student's existing submission here
            // and pre-fill content and attachmentUrl.
            // For simplicity, we'll start fresh or assume the user is updating.
            setContent("");
            setAttachmentUrl("");
            setError(null);
        }
    }, [open, homework]);

    const handleSubmit = async () => {
        if (!homework?.id) {
            setError("Homework ID is missing.");
            return;
        }

        setLoading(true);
        setError(null);
        try {
            await createOrUpdateSubmission({
                homework_id: homework.id,
                content: content || undefined,
                attachment_url: attachmentUrl || undefined,
            });
            onClose();
        } catch (err) {
            console.error("Failed to submit homework", err);
            setError("Не удалось отправить домашнее задание.");
        } finally {
            setLoading(false);
        }
    };

    if (!homework) return null;

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>
                Сдать домашнее задание: {homework.description}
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

                {homework.next_lesson_schedule?.lesson_date && (
                    <Typography variant="subtitle1" sx={{ mb: 2 }}>
                        Срок сдачи:{" "}
                        {new Date(homework.next_lesson_schedule.lesson_date).toLocaleDateString("ru-RU")}
                    </Typography>
                )}

                <TextField
                    autoFocus
                    margin="dense"
                    label="Содержание ответа (текст)"
                    type="text"
                    fullWidth
                    multiline
                    rows={4}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    sx={{ mb: 2 }}
                />
                <TextField
                    margin="dense"
                    label="Ссылка на вложение (URL)"
                    type="url"
                    fullWidth
                    value={attachmentUrl}
                    onChange={(e) => setAttachmentUrl(e.target.value)}
                    sx={{ mb: 2 }}
                />
                {/* TODO: Add actual file upload functionality if needed */}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Отмена</Button>
                <Button
                    onClick={handleSubmit}
                    variant="contained"
                    disabled={loading}
                >
                    Отправить
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default StudentHomeworkSubmissionDialog;
