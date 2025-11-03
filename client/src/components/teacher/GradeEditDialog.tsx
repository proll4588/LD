import { Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button, Box, Typography } from "@mui/material";
import { useEffect, useState } from "react";

interface Props {
    open: boolean;
    onClose: () => void;
    initialGrade: string;
    initialComment: string;
    onApply: (grade: string, comment: string) => void;
}

const GradeEditDialog = ({ open, onClose, initialGrade, initialComment, onApply }: Props) => {
    const [grade, setGrade] = useState("");
    const [comment, setComment] = useState("");

    useEffect(() => {
        if (open) {
            setGrade(initialGrade || "");
            setComment(initialComment || "");
        }
    }, [open, initialGrade, initialComment]);

    // Валидация: пустая строка, одна цифра 1-5, или формат X/Y где X и Y от 1 до 5
    const validateGrade = (value: string): boolean => {
        if (value === "") return true;
        // Одна оценка: 1-5
        if (/^[1-5]$/.test(value)) return true;
        // Две оценки: X/Y где X и Y от 1 до 5
        if (/^[1-5]\/[1-5]$/.test(value)) return true;
        return false;
    };

    const canApply = validateGrade(grade);

    return (
        <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
            <DialogTitle>Оценка за урок</DialogTitle>
            <DialogContent>
                <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
                    <Box>
                        <TextField
                            label="Оценка"
                            value={grade}
                            onChange={(e) => setGrade(e.target.value)}
                            fullWidth
                            placeholder="5 или 5/5"
                            error={grade !== "" && !validateGrade(grade)}
                            helperText={
                                grade !== "" && !validateGrade(grade)
                                    ? "Введите оценку от 1 до 5 или две оценки через / (например, 5/4)"
                                    : "Можно ввести одну оценку (5) или две через / (5/4)"
                            }
                        />
                    </Box>
                    <TextField
                        label="Комментарий"
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        multiline
                        minRows={2}
                    />
                </Box>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Отмена</Button>
                <Button disabled={!canApply} variant="contained" onClick={() => onApply(grade, comment)}>
                    Выставить оценку
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default GradeEditDialog;
