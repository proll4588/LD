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
    Box,
    Typography,
    Divider,
    InputAdornment,
    Avatar,
    Chip,
    Stack,
    FormControlLabel,
    Checkbox,
} from "@mui/material";
import PersonIcon from "@mui/icons-material/Person";
import LockIcon from "@mui/icons-material/Lock";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import BadgeIcon from "@mui/icons-material/Badge";
import SchoolIcon from "@mui/icons-material/School";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import EditIcon from "@mui/icons-material/Edit";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import GroupIcon from "@mui/icons-material/Group";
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

// Русские названия ролей
const roleLabels: Record<Role, string> = {
    [Role.student]: "Ученик",
    [Role.teacher]: "Учитель",
    [Role.parent]: "Родитель",
    [Role.admin]: "Администратор",
};

// Цвета для ролей
const roleColors: Record<Role, string> = {
    [Role.student]: "#1976d2",
    [Role.teacher]: "#2e7d32",
    [Role.parent]: "#9c27b0",
    [Role.admin]: "#d32f2f",
};

// Иконки для ролей
const getRoleIcon = (role: Role) => {
    switch (role) {
        case Role.student:
            return <SchoolIcon />;
        case Role.teacher:
            return <PersonIcon />;
        case Role.parent:
            return <GroupIcon />;
        case Role.admin:
            return <AdminPanelSettingsIcon />;
        default:
            return <PersonIcon />;
    }
};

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
    
    const [useCustomCredentials, setUseCustomCredentials] = useState(false);

    const isEditMode = user !== null;

    useEffect(() => {
        if (isEditMode && user) {
            setFormData({
                login: user.login ?? "",
                password: "", // Password should not be pre-filled
                first_name: user.first_name ?? "",
                last_name: user.last_name ?? "",
                middle_name: user.middle_name ?? "",
                email: user.email ?? "",
                phone_number: user.phone_number ?? "",
                role: user.role ?? Role.student,
            });
            setUseCustomCredentials(false);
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
            setUseCustomCredentials(false);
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
        
        // Если не используем кастомные учётные данные (не в режиме редактирования),
        // удаляем логин и пароль для генерации инвайт-кода
        if (!isEditMode && !useCustomCredentials) {
            delete dataToSave.login;
            delete dataToSave.password;
        } else {
            // Если пароль пустой, не отправляем его
            if (!dataToSave.password || dataToSave.password.trim() === '') {
                delete dataToSave.password;
            }
            
            // Если логин пустой, не отправляем его
            if (!dataToSave.login || dataToSave.login.trim() === '') {
                delete dataToSave.login;
            }
        }
        
        // Удаляем пустые опциональные поля
        if (!dataToSave.email || dataToSave.email.trim() === '') {
            delete dataToSave.email;
        }
        
        if (!dataToSave.phone_number || dataToSave.phone_number.trim() === '') {
            delete dataToSave.phone_number;
        }
        
        if (!dataToSave.middle_name || dataToSave.middle_name.trim() === '') {
            delete dataToSave.middle_name;
        }
        
        onSave(dataToSave as UpdateUserPayload);
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="md"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: 3,
                    overflow: "hidden",
                },
            }}
        >
            <Box
                sx={{
                    background:
                        "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                    color: "white",
                    p: 3,
                    display: "flex",
                    alignItems: "center",
                    gap: 2,
                }}
            >
                <Avatar
                    sx={{
                        bgcolor: "rgba(255,255,255,0.2)",
                        width: 56,
                        height: 56,
                    }}
                >
                    {isEditMode ? (
                        <EditIcon sx={{ fontSize: 32 }} />
                    ) : (
                        <PersonAddIcon sx={{ fontSize: 32 }} />
                    )}
                </Avatar>
                <Box>
                    <Typography variant="h5" fontWeight={600}>
                        {isEditMode
                            ? "Редактировать пользователя"
                            : "Создать пользователя"}
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.9, mt: 0.5 }}>
                        {isEditMode
                            ? "Измените данные пользователя"
                            : "Заполните форму для создания нового пользователя"}
                    </Typography>
                </Box>
            </Box>
            <DialogContent sx={{ p: 3 }}>
                {/* Учетные данные */}
                <Box sx={{ mb: 3 }}>
                    <Typography
                        variant="subtitle1"
                        fontWeight={600}
                        sx={{ mb: 2, color: "primary.main" }}
                    >
                        Учетные данные
                    </Typography>
                    
                    {!isEditMode && (
                        <>
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        checked={useCustomCredentials}
                                        onChange={(e) =>
                                            setUseCustomCredentials(e.target.checked)
                                        }
                                        color="primary"
                                    />
                                }
                                label="Указать свои учётные данные (логин и пароль)"
                                sx={{ mb: 2 }}
                            />
                            
                            {!useCustomCredentials && (
                                <Box
                                    sx={{
                                        p: 2,
                                        borderRadius: 2,
                                        bgcolor: "success.50",
                                        border: "1px solid",
                                        borderColor: "success.200",
                                        mb: 2,
                                    }}
                                >
                                    <Typography variant="body2" color="success.dark">
                                        ✅ <strong>Будет создан инвайт-код</strong> для активации аккаунта. Пользователь сам создаст логин и пароль при активации.
                                    </Typography>
                                </Box>
                            )}
                        </>
                    )}
                    
                    {(isEditMode || useCustomCredentials) && (
                        <Stack spacing={2.5}>
                            <TextField
                                autoFocus={useCustomCredentials}
                                name="login"
                                label="Логин"
                                type="text"
                                fullWidth
                                variant="outlined"
                                value={formData.login || ""}
                                onChange={handleChange}
                                required={useCustomCredentials}
                                placeholder="ivanov_ivan"
                                helperText={
                                    isEditMode
                                        ? undefined
                                        : "Придумайте логин для пользователя"
                                }
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <PersonIcon color="primary" />
                                        </InputAdornment>
                                    ),
                                }}
                            />
                            <TextField
                                name="password"
                                label={isEditMode ? "Новый пароль" : "Пароль"}
                                type="password"
                                fullWidth
                                variant="outlined"
                                value={formData.password || ""}
                                onChange={handleChange}
                                required={useCustomCredentials && !isEditMode}
                                placeholder="••••••••"
                                helperText={
                                    isEditMode
                                        ? "Оставьте пустым, чтобы не менять"
                                        : "Минимум 8 символов"
                                }
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <LockIcon color="primary" />
                                        </InputAdornment>
                                    ),
                                }}
                            />
                        </Stack>
                    )}
                </Box>

                <Divider sx={{ my: 3 }} />

                {/* Личные данные */}
                <Box sx={{ mb: 3 }}>
                    <Typography
                        variant="subtitle1"
                        fontWeight={600}
                        sx={{ mb: 2, color: "primary.main" }}
                    >
                        Личные данные
                    </Typography>
                    <Stack spacing={2.5}>
                        <TextField
                            name="last_name"
                            label="Фамилия"
                            type="text"
                            fullWidth
                            variant="outlined"
                            value={formData.last_name || ""}
                            onChange={handleChange}
                            required
                            placeholder="Иванов"
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <BadgeIcon color="action" />
                                    </InputAdornment>
                                ),
                            }}
                        />
                        <TextField
                            name="first_name"
                            label="Имя"
                            type="text"
                            fullWidth
                            variant="outlined"
                            value={formData.first_name || ""}
                            onChange={handleChange}
                            required
                            placeholder="Иван"
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <BadgeIcon color="action" />
                                    </InputAdornment>
                                ),
                            }}
                        />
                        <TextField
                            name="middle_name"
                            label="Отчество (опционально)"
                            type="text"
                            fullWidth
                            variant="outlined"
                            value={formData.middle_name || ""}
                            onChange={handleChange}
                            placeholder="Иванович"
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <BadgeIcon color="action" />
                                    </InputAdornment>
                                ),
                            }}
                        />
                    </Stack>
                </Box>

                <Divider sx={{ my: 3 }} />

                {/* Контактная информация */}
                <Box sx={{ mb: 3 }}>
                    <Typography
                        variant="subtitle1"
                        fontWeight={600}
                        sx={{ mb: 2, color: "primary.main" }}
                    >
                        Контактная информация
                    </Typography>
                    <Stack spacing={2.5}>
                        <TextField
                            name="email"
                            label="Email (опционально)"
                            type="email"
                            fullWidth
                            variant="outlined"
                            value={formData.email || ""}
                            onChange={handleChange}
                            placeholder="example@school.com"
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <EmailIcon color="action" />
                                    </InputAdornment>
                                ),
                            }}
                        />
                        <TextField
                            name="phone_number"
                            label="Номер телефона (опционально)"
                            type="tel"
                            fullWidth
                            variant="outlined"
                            value={formData.phone_number || ""}
                            onChange={handleChange}
                            placeholder="+7 (999) 123-45-67"
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <PhoneIcon color="action" />
                                    </InputAdornment>
                                ),
                            }}
                        />
                    </Stack>
                </Box>

                <Divider sx={{ my: 3 }} />

                {/* Роль */}
                <Box>
                    <Typography
                        variant="subtitle1"
                        fontWeight={600}
                        sx={{ mb: 2, color: "primary.main" }}
                    >
                        Роль в системе
                    </Typography>
                    <FormControl fullWidth>
                        <InputLabel>Роль</InputLabel>
                        <Select
                            name="role"
                            value={formData.role}
                            label="Роль"
                            onChange={handleSelectChange}
                            renderValue={(selected) => (
                                <Box
                                    sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 1,
                                    }}
                                >
                                    <Chip
                                        icon={getRoleIcon(selected)}
                                        label={roleLabels[selected]}
                                        size="small"
                                        sx={{
                                            bgcolor: roleColors[selected],
                                            color: "white",
                                            "& .MuiChip-icon": {
                                                color: "white",
                                            },
                                        }}
                                    />
                                </Box>
                            )}
                        >
                            {Object.values(Role).map((role) => (
                                <MenuItem key={role} value={role}>
                                    <Box
                                        sx={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: 2,
                                        }}
                                    >
                                        <Avatar
                                            sx={{
                                                width: 32,
                                                height: 32,
                                                bgcolor: roleColors[role],
                                            }}
                                        >
                                            {getRoleIcon(role)}
                                        </Avatar>
                                        <Box>
                                            <Typography fontWeight={500}>
                                                {roleLabels[role]}
                                            </Typography>
                                            <Typography
                                                variant="caption"
                                                color="text.secondary"
                                            >
                                                {role}
                                            </Typography>
                                        </Box>
                                    </Box>
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Box>
            </DialogContent>
            <DialogActions sx={{ p: 3, pt: 0 }}>
                <Button
                    onClick={onClose}
                    size="large"
                    sx={{ minWidth: 100 }}
                >
                    Отмена
                </Button>
                <Button
                    onClick={handleSave}
                    variant="contained"
                    size="large"
                    sx={{
                        minWidth: 120,
                        background:
                            "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                        "&:hover": {
                            background:
                                "linear-gradient(135deg, #5568d3 0%, #6a3f8f 100%)",
                        },
                    }}
                >
                    Сохранить
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default UserDialog;
