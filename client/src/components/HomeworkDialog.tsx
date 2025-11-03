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
import type { Homework, Schedule } from "../types/models";
import { format, parseISO } from "date-fns";
import { ru } from "date-fns/locale";

const HomeworkDialog = ({
    open,
    onClose,
    scheduleItem,
}: {
    open: boolean;
    onClose: () => void;
    scheduleItem: Schedule | null;
}) => {
    const [homework, setHomework] = useState<Homework | null>(null);
    const [description, setDescription] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [gradingDialogOpen, setGradingDialogOpen] = useState(false);

    useEffect(() => {
        if (open && scheduleItem) {
            setIsLoading(true);

            // Загружаем домашнее задание
            getHomeworkForSchedule(
                typeof scheduleItem.id === "number"
                    ? scheduleItem.id
                    : parseInt(String(scheduleItem.id).split("_")[1]) || 0
            )
                .then((data) => {
                    if (data && data.length > 0) {
                        const hw = data[0];
                        setHomework(hw);
                        setDescription(hw.description || "");
                    } else {
                        setHomework(null);
                        setDescription("");
                    }
                })
                .catch((e) => console.error("Failed to fetch homework", e))
                .finally(() => setIsLoading(false));
        }
    }, [open, scheduleItem]);

    const handleSave = async () => {
        if (!description || !scheduleItem) return;

        // Если это виртуальный ID (из шаблона), нужно сначала создать реальную запись расписания
        let scheduleId: number;
        if (typeof scheduleItem.id === "number") {
            scheduleId = scheduleItem.id;
        } else {
            // Это виртуальный ID из шаблона, нужно создать реальную запись
            // Для этого вызываем ensureRealSchedule, но в этом компоненте мы просто передадим данные
            // Пользователь должен выбрать реальный урок из расписания
            console.error(
                "Cannot create homework for template schedule. Please select a real lesson."
            );
            return;
        }

        const data: {
            schedule_id: number;
            description: string;
        } = {
            schedule_id: scheduleId,
            description,
        };

        try {
            if (homework) {
                await updateHomework(homework.id, data);
            } else {
                await createHomework(data);
            }
            onClose();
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
                    {scheduleItem?.lesson_date
                        ? format(
                              parseISO(scheduleItem.lesson_date),
                              "EEEE, dd MMMM yyyy",
                              { locale: ru }
                          )
                        : ""}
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
                            required
                        />
                    </Box>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Отмена</Button>
                <Button
                    onClick={handleSave}
                    variant="contained"
                    disabled={!description || isLoading}
                >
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
