import { useState, useEffect, useCallback } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    CircularProgress,
    Alert,
    List,
    ListItem,
    TextField,
    Box,
    Typography,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
} from "@mui/material";
import { getSubmissionsForHomework } from "../../services/homeworkSubmissionService";
import { createOrUpdateHomeworkGrade } from "../../services/gradeService";
import type { HomeworkSubmission } from "../../types/models";

interface HomeworkGradingDialogProps {
    open: boolean;
    onClose: () => void;
    homeworkId: number | null;
}

interface SubmissionWithGradeState extends HomeworkSubmission {
    gradeValue: string;
    comment: string;
}

const HomeworkGradingDialog: React.FC<HomeworkGradingDialogProps> = ({
    open,
    onClose,
    homeworkId,
}) => {
    const [submissions, setSubmissions] = useState<SubmissionWithGradeState[]>(
        []
    );
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const fetchSubmissions = useCallback(async () => {
        if (!homeworkId) return;
        setLoading(true);
        setError(null);
        try {
            const fetchedSubmissions = await getSubmissionsForHomework(
                homeworkId
            );
            // Initialize grade and comment for each submission
            const submissionsWithGrade = fetchedSubmissions.map(
                (sub: HomeworkSubmission) => ({
                    ...sub,
                    gradeValue: "", // Placeholder for grade
                    comment: "", // Placeholder for comment
                })
            );
            setSubmissions(submissionsWithGrade);
        } catch (err) {
            console.error("Failed to fetch homework submissions", err);
            setError("Не удалось загрузить сданные работы.");
        } finally {
            setLoading(false);
        }
    }, [homeworkId]);

    useEffect(() => {
        if (open && homeworkId) {
            fetchSubmissions();
        }
    }, [open, homeworkId, fetchSubmissions]);

    const handleGradeChange = (submissionId: number, value: string) => {
        setSubmissions((prev) =>
            prev.map((sub) =>
                sub.id === submissionId ? { ...sub, gradeValue: value } : sub
            )
        );
    };

    const handleCommentChange = (submissionId: number, value: string) => {
        setSubmissions((prev) =>
            prev.map((sub) =>
                sub.id === submissionId ? { ...sub, comment: value } : sub
            )
        );
    };

    const handleSaveGrades = async () => {
        if (!homeworkId) return;
        setLoading(true);
        setError(null);
        try {
            const gradePromises = submissions.map((sub) => {
                if (sub.gradeValue) {
                    // Only save if a grade is provided
                    return createOrUpdateHomeworkGrade({
                        homeworkSubmissionId: sub.id,
                        gradeValue: sub.gradeValue,
                        comment: sub.comment || undefined,
                    });
                }
                return Promise.resolve(); // Resolve immediately if no grade
            });
            await Promise.all(gradePromises);
            onClose(); // Close on successful save
        } catch (err) {
            console.error("Failed to save grades", err);
            setError("Не удалось сохранить оценки.");
        } finally {
            setLoading(false);
        }
    };

    if (!homeworkId) return null;

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
            <DialogTitle>
                Оценивание домашних заданий для ДЗ ID: {homeworkId}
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

                {submissions.length === 0 && !loading && !error && (
                    <Typography>
                        Пока нет сданных работ для этого домашнего задания.
                    </Typography>
                )}

                <List>
                    {submissions.map((sub) => (
                        <ListItem
                            key={sub.id}
                            divider
                            sx={{
                                flexDirection: "column",
                                alignItems: "flex-start",
                            }}
                        >
                            <Typography variant="subtitle1" fontWeight="bold">
                                Ученик: {sub.student.last_name}{" "}
                                {sub.student.first_name} ({sub.student.login})
                            </Typography>
                            <Typography variant="body2" sx={{ mt: 1 }}>
                                Сдано:{" "}
                                {new Date(sub.submission_date).toLocaleString(
                                    "ru-RU"
                                )}
                            </Typography>
                            {sub.content && (
                                <Typography variant="body2" sx={{ mt: 1 }}>
                                    Содержание: {sub.content}
                                </Typography>
                            )}
                            {sub.attachment_url && (
                                <Typography variant="body2" sx={{ mt: 1 }}>
                                    Вложение:{" "}
                                    <a
                                        href={sub.attachment_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        {sub.attachment_url}
                                    </a>
                                </Typography>
                            )}

                            <Box
                                sx={{
                                    display: "flex",
                                    gap: 2,
                                    mt: 2,
                                    width: "100%",
                                }}
                            >
                                <FormControl
                                    sx={{ minWidth: 120 }}
                                    size="small"
                                >
                                    <InputLabel>Оценка</InputLabel>
                                    <Select
                                        value={sub.gradeValue}
                                        label="Оценка"
                                        onChange={(e) =>
                                            handleGradeChange(
                                                sub.id,
                                                e.target.value as string
                                            )
                                        }
                                    >
                                        <MenuItem value="">--</MenuItem>
                                        <MenuItem value="5">5</MenuItem>
                                        <MenuItem value="4">4</MenuItem>
                                        <MenuItem value="3">3</MenuItem>
                                        <MenuItem value="2">2</MenuItem>
                                        <MenuItem value="1">1</MenuItem>
                                        <MenuItem value="Зачет">Зачет</MenuItem>
                                        <MenuItem value="Не зачет">
                                            Не зачет
                                        </MenuItem>
                                    </Select>
                                </FormControl>
                                <TextField
                                    label="Комментарий"
                                    variant="outlined"
                                    size="small"
                                    fullWidth
                                    value={sub.comment}
                                    onChange={(e) =>
                                        handleCommentChange(
                                            sub.id,
                                            e.target.value
                                        )
                                    }
                                />
                            </Box>
                        </ListItem>
                    ))}
                </List>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Отмена</Button>
                <Button
                    onClick={handleSaveGrades}
                    variant="contained"
                    disabled={loading}
                >
                    Сохранить оценки
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default HomeworkGradingDialog;
