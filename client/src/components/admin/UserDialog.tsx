import { useEffect, useState } from "react";
import {
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    TextField,
    Button,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    type SelectChangeEvent,
} from "@mui/material";
import Grid from "@mui/material/GridLegacy";
import { Role, type User } from "../../types/models"; // Import Role from models
import type {
    CreateUserPayload,
    UpdateUserPayload,
} from "../../services/userService";

interface UserFormData {
    login: string;
    password?: string; // Make password optional
    first_name: string;
    last_name: string;
    middle_name?: string;
    email: string;
    phone_number?: string;
    role: Role;
}

interface Props {
    open: boolean;
    onClose: () => void;
    onSave: (data: CreateUserPayload | UpdateUserPayload) => void;
    user: User | null;
}

const UserDialog = ({ open, onClose, onSave, user }: Props) => {
    const [formData, setFormData] = useState<UserFormData>({
        login: "",
        password: "",
        first_name: "",
        last_name: "",
        middle_name: "",
        email: "",
        phone_number: "",
        role: Role.student, // Default role
    });

    const isEditMode = user !== null;

    useEffect(() => {
        if (isEditMode && user) {
            setFormData({
                login: user.login || "",
                password: "", // Password should not be pre-filled
                first_name: user.first_name || "",
                last_name: user.last_name || "",
                middle_name: user.middle_name || "",
                email: user.email || "",
                phone_number: user.phone_number || "",
                role: user.role || Role.student,
            });
        } else {
            // Reset form for new user
            setFormData({
                login: "",
                password: "",
                first_name: "",
                last_name: "",
                middle_name: "",
                email: "",
                phone_number: "",
                role: Role.student,
            });
        }
    }, [user, open, isEditMode]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name as string]: value }));
    };

    const handleSelectChange = (e: SelectChangeEvent<Role>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name as string]: value as Role }));
    };

    const handleSave = () => {
        const dataToSave: Partial<UserFormData> = { ...formData };
        if (isEditMode && !dataToSave.password) {
            // Don't send empty password on edit
            delete dataToSave.password;
        }
        onSave(dataToSave as UpdateUserPayload);
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                {isEditMode
                    ? "Редактировать пользователя"
                    : "Создать пользователя"}
            </DialogTitle>
            <DialogContent>
                <Grid container spacing={2} sx={{ mt: 1 }}>
                    <Grid xs={12} sm={6}>
                        <TextField
                            autoFocus
                            name="login"
                            label="Логин"
                            type="text"
                            fullWidth
                            variant="outlined"
                            value={formData.login}
                            onChange={handleChange}
                        />
                    </Grid>
                    <Grid xs={12} sm={6}>
                        <TextField
                            name="password"
                            label={
                                isEditMode
                                    ? "Новый пароль (оставьте пустым чтобы не менять)"
                                    : "Пароль"
                            }
                            type="password"
                            fullWidth
                            variant="outlined"
                            value={formData.password}
                            onChange={handleChange}
                            required={!isEditMode}
                        />
                    </Grid>
                    <Grid xs={12} sm={6}>
                        <TextField
                            name="last_name"
                            label="Фамилия"
                            type="text"
                            fullWidth
                            variant="outlined"
                            value={formData.last_name}
                            onChange={handleChange}
                        />
                    </Grid>
                    <Grid xs={12} sm={6}>
                        <TextField
                            name="first_name"
                            label="Имя"
                            type="text"
                            fullWidth
                            variant="outlined"
                            value={formData.first_name}
                            onChange={handleChange}
                        />
                    </Grid>
                    <Grid xs={12} sm={6}>
                        <TextField
                            name="middle_name"
                            label="Отчество"
                            type="text"
                            fullWidth
                            variant="outlined"
                            value={formData.middle_name}
                            onChange={handleChange}
                        />
                    </Grid>
                    <Grid xs={12} sm={6}>
                        <TextField
                            name="email"
                            label="Email"
                            type="email"
                            fullWidth
                            variant="outlined"
                            value={formData.email}
                            onChange={handleChange}
                        />
                    </Grid>
                    <Grid xs={12} sm={6}>
                        <TextField
                            name="phone_number"
                            label="Номер телефона"
                            type="tel"
                            fullWidth
                            variant="outlined"
                            value={formData.phone_number}
                            onChange={handleChange}
                        />
                    </Grid>
                    <Grid xs={12} sm={6}>
                        <FormControl fullWidth>
                            <InputLabel>Роль</InputLabel>
                            <Select
                                name="role"
                                value={formData.role}
                                label="Роль"
                                onChange={handleSelectChange}
                            >
                                {Object.values(Role).map((role) => (
                                    <MenuItem key={role} value={role}>
                                        {role}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Отмена</Button>
                <Button onClick={handleSave} variant="contained">
                    Сохранить
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default UserDialog;
