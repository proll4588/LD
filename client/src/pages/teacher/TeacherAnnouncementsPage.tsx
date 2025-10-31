import { useState, useEffect, useCallback } from "react";
import {
    Box,
    Typography,
    Button,
    IconButton,
    Alert,
    CircularProgress,
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import type { GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import {
    getAnnouncements,
    deleteAnnouncement,
} from "../../services/announcementService";
import AnnouncementDialog from "../../components/teacher/AnnouncementDialog";
import type { Announcement } from "../../types/models";

const TeacherAnnouncementsPage = () => {
    const [announcements, setAnnouncements] = useState<Announcement[]>([]);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingAnnouncement, setEditingAnnouncement] =
        useState<Announcement | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchAnnouncements = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await getAnnouncements();
            setAnnouncements(data);
        } catch (err) {
            console.error("Failed to fetch announcements", err);
            setError("Не удалось загрузить объявления.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAnnouncements();
    }, [fetchAnnouncements]);

    const handleOpenCreate = () => {
        setEditingAnnouncement(null);
        setDialogOpen(true);
    };

    const handleOpenEdit = (announcement: Announcement) => {
        setEditingAnnouncement(announcement);
        setDialogOpen(true);
    };

    const handleCloseDialog = () => {
        setDialogOpen(false);
        setEditingAnnouncement(null);
        fetchAnnouncements(); // Refresh data after save/cancel
    };

    const handleDelete = async (id: number) => {
        if (window.confirm("Вы уверены, что хотите удалить это объявление?")) {
            setLoading(true);
            setError(null);
            try {
                await deleteAnnouncement(id);
                fetchAnnouncements(); // Refresh data
            } catch (err) {
                console.error("Failed to delete announcement", err);
                setError("Не удалось удалить объявление.");
            } finally {
                setLoading(false);
            }
        }
    };

    const columns: GridColDef<Announcement>[] = [
        { field: "id", headerName: "ID", width: 70 },
        { field: "title", headerName: "Заголовок", width: 200 },
        { field: "content", headerName: "Содержание", flex: 1 },
        {
            field: "author",
            headerName: "Автор",
            width: 150,
            valueGetter: (_, row) => {
                if (row && row.author) {
                    return `${row.author.last_name || ""} ${
                        row.author.first_name || ""
                    }`;
                }
                return "";
            },
        },
        {
            field: "target_class",
            headerName: "Класс",
            width: 120,
            valueGetter: (_, row) => row.target_class?.name || "Все",
        },
        {
            field: "created_at",
            headerName: "Дата создания",
            width: 180,
            valueFormatter: (_, row) =>
                new Date(row.created_at).toLocaleString("ru-RU"),
        },
        {
            field: "actions",
            headerName: "Действия",
            width: 120,
            sortable: false,
            renderCell: (params: GridRenderCellParams<Announcement>) => (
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

    if (loading) {
        return <CircularProgress />;
    }

    if (error) {
        return <Alert severity="error">{error}</Alert>;
    }

    return (
        <Box sx={{ height: 600, width: "100%" }}>
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 2,
                }}
            >
                <Typography variant="h4">Управление объявлениями</Typography>
                <Button variant="contained" onClick={handleOpenCreate}>
                    Создать объявление
                </Button>
            </Box>
            <DataGrid
                rows={announcements}
                columns={columns}
                checkboxSelection
                disableRowSelectionOnClick
            />
            <AnnouncementDialog
                open={dialogOpen}
                onClose={handleCloseDialog}
                onSave={fetchAnnouncements}
                announcement={editingAnnouncement}
            />
        </Box>
    );
};

export default TeacherAnnouncementsPage;
