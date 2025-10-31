import { useEffect, useState } from "react";
import {
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    TextField,
    Button,
    Box,
    Typography,
    CircularProgress,
} from "@mui/material";
import {
    getHomeworkForSchedule,
    createHomework,
    updateHomework,
} from "../services/homeworkService";
import HomeworkGradingDialog from "./teacher/HomeworkGradingDialog";
import type { Homework } from "../types/models";

const HomeworkDialog = ({
    open,
    onClose,
    scheduleItem,
}: {
    open: boolean;
    onClose: () => void;
    scheduleItem: any;
}) => {
    const [homework, setHomework] = useState<Homework | null>(null);
    const [description, setDescription] = useState("");
    const [dueDate, setDueDate] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [gradingDialogOpen, setGradingDialogOpen] = useState(false);

    useEffect(() => {
        if (open && scheduleItem) {
            setIsLoading(true);
            getHomeworkForSchedule(scheduleItem.id)
                .then((data) => {
                    if (data && data.length > 0) {
                        // Assuming one homework per lesson for now
                        const hw = data[0];
                        setHomework(hw);
                        setDescription(hw.description || "");
                        setDueDate(
                            hw.due_date
                                ? new Date(hw.due_date)
                                      .toISOString()
                                      .split("T")[0]
                                : ""
                        );
                    } else {
                        // No existing homework, reset fields
                        setHomework(null);
                        setDescription("");
                        setDueDate("");
                    }
                })
                .catch((e) => console.error("Failed to fetch homework", e))
                .finally(() => setIsLoading(false));
        }
    }, [open, scheduleItem]);

    const handleSave = async () => {
        if (!description || !dueDate) return;

        const data: {
            schedule_id: any;
            description: string;
            due_date: string;
        } = {
            schedule_id: scheduleItem.id,
            description,
            due_date: dueDate,
        };

        try {
            if (homework) {
                // Editing existing homework
                await updateHomework(homework.id, data);
            } else {
                // Creating new homework
                await createHomework(data);
            }
            onClose(); // Close dialog on success
        } catch (error) {
            console.error("Failed to save homework", error);
        }
    };

    const handleOpenGradingDialog = () => {
        setGradingDialogOpen(true);
    };

    const handleCloseGradingDialog = () => {
        setGradingDialogOpen(false);
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                Домашнее задание для урока: <br />
                <Typography variant="subtitle1">
                    {scheduleItem?.assignment.subject.name} -{" "}
                    {new Date(scheduleItem?.lesson_date).toLocaleDateString(
                        "ru-RU"
                    )}
                </Typography>
            </DialogTitle>
            <DialogContent>
                {isLoading ? (
                    <CircularProgress />
                ) : (
                    <Box sx={{ mt: 2 }}>
                        <TextField
                            label="Описание задания"
                            multiline
                            rows={4}
                            fullWidth
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        />
                        <TextField
                            label="Срок сдачи"
                            type="date"
                            fullWidth
                            InputLabelProps={{ shrink: true }}
                            sx={{ mt: 2 }}
                            value={dueDate}
                            onChange={(e) => setDueDate(e.target.value)}
                        />
                    </Box>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Отмена</Button>
                <Button onClick={handleSave} variant="contained">
                    Сохранить
                </Button>
                {homework && (
                    <Button
                        onClick={handleOpenGradingDialog}
                        variant="outlined"
                        sx={{ ml: 1 }}
                    >
                        Оценить сданные работы
                    </Button>
                )}
            </DialogActions>
            {homework && (
                <HomeworkGradingDialog
                    open={gradingDialogOpen}
                    onClose={handleCloseGradingDialog}
                    homeworkId={homework.id}
                />
            )}
        </Dialog>
    );
};

export default HomeworkDialog;
