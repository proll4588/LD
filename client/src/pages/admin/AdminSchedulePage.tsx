import { useState, useEffect, useCallback } from "react";
import { Box, Typography, Button, IconButton, Card } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import type { GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import {
    getSchedules,
    createSchedule,
    updateSchedule,
    deleteSchedule,
} from "../../services/scheduleService";
import type {
    CreateSchedulePayload,
    UpdateSchedulePayload,
} from "../../services/scheduleService";
import ScheduleDialog from "../../components/admin/ScheduleDialog";
import type { Schedule } from "../../types/models";

const AdminSchedulePage = () => {
    const [items, setItems] = useState<Schedule[]>([]);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<Schedule | null>(null);

    const fetchItems = useCallback(async () => {
        try {
            const data = await getSchedules();
            setItems(data);
        } catch (error) {
            console.error("Failed to fetch schedules", error);
        }
    }, []);

    useEffect(() => {
        fetchItems();
    }, [fetchItems]);

    const handleOpenCreate = () => {
        setEditingItem(null);
        setDialogOpen(true);
    };

    const handleOpenEdit = (item: Schedule) => {
        setEditingItem(item);
        setDialogOpen(true);
    };

    const handleCloseDialog = () => {
        setDialogOpen(false);
        setEditingItem(null);
    };

    const handleSave = async (
        data: CreateSchedulePayload | UpdateSchedulePayload
    ) => {
        try {
            if (editingItem) {
                await updateSchedule(
                    editingItem.id,
                    data as UpdateSchedulePayload
                );
            } else {
                await createSchedule(data as CreateSchedulePayload);
            }
            fetchItems();
            handleCloseDialog();
        } catch (error) {
            console.error("Failed to save schedule", error);
        }
    };

    const handleDelete = async (id: number) => {
        if (
            window.confirm(
                "Вы уверены, что хотите удалить этот урок из расписания?"
            )
        ) {
            try {
                await deleteSchedule(id);
                fetchItems();
            } catch (error) {
                console.error("Failed to delete schedule", error);
            }
        }
    };

    const columns: GridColDef<Schedule>[] = [
        { field: "id", headerName: "ID", width: 70 },
        {
            field: "lesson_date",
            headerName: "Дата",
            width: 120,
            renderCell: (params: GridRenderCellParams<Schedule>) =>
                params?.row?.lesson_date
                    ? new Date(params.row.lesson_date).toLocaleDateString(
                          "ru-RU"
                      )
                    : "",
        },
        { field: "lesson_number", headerName: "№ урока", width: 90 },
        {
            field: "class",
            headerName: "Класс",
            width: 100,
            valueGetter: (_, row) => row.assignment.class.name,
        },
        {
            field: "subject",
            headerName: "Предмет",
            width: 150,
            valueGetter: (_, row) => row.assignment.subject.name,
        },
        {
            field: "teacher",
            headerName: "Учитель",
            width: 200,
            valueGetter: (_, row) =>
                `${row.assignment.teacher.last_name} ${row.assignment.teacher.first_name}`,
        },
        { field: "lesson_topic", headerName: "Тема урока", flex: 1 },
        { field: "room_number", headerName: "Кабинет", width: 100 },
        {
            field: "actions",
            headerName: "Действия",
            width: 120,
            sortable: false,
            renderCell: (params: GridRenderCellParams<Schedule>) => (
                <>
                    <IconButton onClick={() => handleOpenEdit(params.row)}>
                        <EditIcon />
                    </IconButton>
                    <IconButton onClick={() => handleDelete(params.row.id)}>
                        <DeleteIcon />
                    </IconButton>
                </>
            ),
        },
    ];

    return (
        <Box>
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 3,
                }}
            >
                <Typography variant="h5" fontWeight={600}>Управление расписанием</Typography>
                <Button variant="contained" onClick={handleOpenCreate}>
                    Создать урок
                </Button>
            </Box>
            <Card>
                <Box sx={{ height: 600, width: "100%" }}>
                    <DataGrid
                        rows={items}
                        columns={columns}
                        checkboxSelection
                        disableRowSelectionOnClick
                        sx={{
                            border: 'none',
                            '& .MuiDataGrid-cell': {
                                borderBottom: '1px solid rgba(224, 224, 224, 0.5)',
                            },
                        }}
                    />
                </Box>
            </Card>
            <ScheduleDialog
                open={dialogOpen}
                onClose={handleCloseDialog}
                onSave={handleSave}
                item={editingItem}
            />
        </Box>
    );
};

export default AdminSchedulePage;
