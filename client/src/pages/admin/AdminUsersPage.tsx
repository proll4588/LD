import { useState, useEffect, useCallback } from "react";
import { Box, Typography, Button, IconButton, Card } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import type { GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import FamilyRestroomIcon from "@mui/icons-material/FamilyRestroom";
import {
    getUsers,
    createUser,
    updateUser,
    deleteUser,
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

    const columns: GridColDef<User>[] = [
        { field: "id", headerName: "ID", width: 90 },
        { field: "login", headerName: "Логин", width: 150 },
        { field: "last_name", headerName: "Фамилия", width: 150 },
        { field: "first_name", headerName: "Имя", width: 150 },
        { field: "role", headerName: "Роль", width: 110 },
        {
            field: "actions",
            headerName: "Действия",
            width: 180,
            sortable: false,
            renderCell: (params: GridRenderCellParams<User>) => (
                <>
                    <IconButton onClick={() => handleOpenEdit(params.row)}>
                        <EditIcon />
                    </IconButton>
                    <IconButton onClick={() => handleDeleteUser(params.row.id)}>
                        <DeleteIcon />
                    </IconButton>
                    {params.row.role === "student" && (
                        <IconButton
                            onClick={() =>
                                handleOpenParentLinkDialog(params.row.id)
                            }
                            title="Управление родителями"
                        >
                            <FamilyRestroomIcon />
                        </IconButton>
                    )}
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
