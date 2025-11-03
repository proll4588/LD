import { useState, useEffect, useCallback } from "react";
import { Box, Typography, Button, IconButton, Card, Chip, Tooltip } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import type { GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import FamilyRestroomIcon from "@mui/icons-material/FamilyRestroom";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import RefreshIcon from "@mui/icons-material/Refresh";
import LockResetIcon from "@mui/icons-material/LockReset";
import {
    getUsers,
    createUser,
    updateUser,
    deleteUser,
    regenerateActivationToken,
    resetPassword,
} from "../../services/userService";
import type {
    CreateUserPayload,
    UpdateUserPayload,
} from "../../services/userService";
import UserDialog from "../../components/admin/UserDialog";
import ParentLinkDialog from "../../components/admin/ParentLinkDialog";
import type { User } from "../../types/models";

const AdminUsersPage = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [parentLinkDialogOpen, setParentLinkDialogOpen] = useState(false);
    const [selectedStudentForParentLink, setSelectedStudentForParentLink] =
        useState<number | null>(null);

    const fetchUsers = useCallback(async () => {
        try {
            const data = await getUsers();
            setUsers(data);
        } catch (error) {
            console.error("Failed to fetch users", error);
        }
    }, []);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const handleOpenCreate = () => {
        setEditingUser(null);
        setDialogOpen(true);
    };

    const handleOpenEdit = (user: User) => {
        setEditingUser(user);
        setDialogOpen(true);
    };

    const handleCloseDialog = () => {
        setDialogOpen(false);
        setEditingUser(null);
    };

    const handleSaveUser = async (
        userData: CreateUserPayload | UpdateUserPayload
    ) => {
        try {
            if (editingUser) {
                await updateUser(editingUser.id, userData as UpdateUserPayload);
            } else {
                await createUser(userData as CreateUserPayload);
            }
            fetchUsers(); // Refresh data
            handleCloseDialog();
        } catch (error) {
            console.error("Failed to save user", error);
        }
    };

    const handleDeleteUser = async (id: number) => {
        if (
            window.confirm("Вы уверены, что хотите удалить этого пользователя?")
        ) {
            try {
                await deleteUser(id);
                fetchUsers(); // Refresh data
            } catch (error) {
                console.error("Failed to delete user", error);
            }
        }
    };

    const handleOpenParentLinkDialog = (studentId: number) => {
        setSelectedStudentForParentLink(studentId);
        setParentLinkDialogOpen(true);
    };

    const handleCloseParentLinkDialog = () => {
        setParentLinkDialogOpen(false);
        setSelectedStudentForParentLink(null);
        fetchUsers(); // Refresh users in case parent links affect display (e.g., parent count)
    };

    const handleCopyActivationCode = (code: string) => {
        navigator.clipboard.writeText(code);
        alert(`Код активации ${code} скопирован!`);
    };

    const handleRegenerateCode = async (userId: number) => {
        if (window.confirm("Сгенерировать новый код активации?")) {
            try {
                await regenerateActivationToken(userId);
                fetchUsers(); // Refresh to show new code
            } catch (error) {
                console.error("Failed to regenerate code", error);
                alert("Ошибка при генерации нового кода");
            }
        }
    };

    const handleResetPassword = async (userId: number, userName: string) => {
        if (
            window.confirm(
                `Сбросить пароль для пользователя ${userName}?\n\nАккаунт будет деактивирован, и пользователь получит новый инвайт-код для создания нового логина и пароля.`
            )
        ) {
            try {
                await resetPassword(userId);
                fetchUsers(); // Refresh to show new status
                alert("Пароль сброшен! Новый инвайт-код сгенерирован.");
            } catch (error) {
                console.error("Failed to reset password", error);
                alert("Ошибка при сбросе пароля");
            }
        }
    };

    const columns: GridColDef<User>[] = [
        { field: "id", headerName: "ID", width: 70 },
        { field: "login", headerName: "Логин", width: 130 },
        { field: "last_name", headerName: "Фамилия", width: 130 },
        { field: "first_name", headerName: "Имя", width: 130 },
        { field: "role", headerName: "Роль", width: 100 },
        {
            field: "is_activated",
            headerName: "Статус",
            width: 120,
            renderCell: (params: GridRenderCellParams<User>) => (
                <Chip
                    label={params.row.is_activated ? "Активирован" : "Ожидает"}
                    color={params.row.is_activated ? "success" : "warning"}
                    size="small"
                />
            ),
        },
        {
            field: "activation_token",
            headerName: "Инвайт-код",
            width: 180,
            renderCell: (params: GridRenderCellParams<User>) => {
                if (params.row.is_activated) {
                    return <Typography variant="body2" color="text.secondary">—</Typography>;
                }
                if (!params.row.activation_token) {
                    return <Typography variant="body2" color="text.secondary">—</Typography>;
                }
                return (
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <Chip
                            label={params.row.activation_token}
                            size="small"
                            color="primary"
                            variant="outlined"
                        />
                        <Tooltip title="Копировать код">
                            <IconButton
                                size="small"
                                onClick={() =>
                                    handleCopyActivationCode(
                                        params.row.activation_token!
                                    )
                                }
                            >
                                <ContentCopyIcon fontSize="small" />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title="Создать новый код">
                            <IconButton
                                size="small"
                                onClick={() =>
                                    handleRegenerateCode(params.row.id)
                                }
                            >
                                <RefreshIcon fontSize="small" />
                            </IconButton>
                        </Tooltip>
                    </Box>
                );
            },
        },
        {
            field: "actions",
            headerName: "Действия",
            width: 200,
            sortable: false,
            renderCell: (params: GridRenderCellParams<User>) => (
                <Box sx={{ display: "flex", gap: 0.5 }}>
                    <Tooltip title="Редактировать">
                        <IconButton
                            size="small"
                            onClick={() => handleOpenEdit(params.row)}
                        >
                            <EditIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                    {params.row.is_activated && (
                        <Tooltip title="Сбросить пароль">
                            <IconButton
                                size="small"
                                onClick={() =>
                                    handleResetPassword(
                                        params.row.id,
                                        `${params.row.first_name} ${params.row.last_name}`
                                    )
                                }
                            >
                                <LockResetIcon fontSize="small" />
                            </IconButton>
                        </Tooltip>
                    )}
                    {params.row.role === "student" && (
                        <Tooltip title="Управление родителями">
                            <IconButton
                                size="small"
                                onClick={() =>
                                    handleOpenParentLinkDialog(params.row.id)
                                }
                            >
                                <FamilyRestroomIcon fontSize="small" />
                            </IconButton>
                        </Tooltip>
                    )}
                    <Tooltip title="Удалить">
                        <IconButton
                            size="small"
                            onClick={() => handleDeleteUser(params.row.id)}
                        >
                            <DeleteIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                </Box>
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
                <Typography variant="h5" fontWeight={600}>
                    Управление пользователями
                </Typography>
                <Button variant="contained" onClick={handleOpenCreate}>
                    Создать пользователя
                </Button>
            </Box>
            <Card>
                <Box sx={{ height: 600, width: "100%" }}>
                    <DataGrid
                        rows={users}
                        columns={columns}
                        checkboxSelection
                        disableRowSelectionOnClick
                        sx={{
                            border: "none",
                            "& .MuiDataGrid-cell": {
                                borderBottom:
                                    "1px solid rgba(224, 224, 224, 0.5)",
                            },
                        }}
                    />
                </Box>
            </Card>
            <UserDialog
                open={dialogOpen}
                onClose={handleCloseDialog}
                onSave={handleSaveUser}
                user={editingUser}
            />
            {selectedStudentForParentLink && (
                <ParentLinkDialog
                    open={parentLinkDialogOpen}
                    onClose={handleCloseParentLinkDialog}
                    studentId={selectedStudentForParentLink}
                />
            )}
        </Box>
    );
};

export default AdminUsersPage;
