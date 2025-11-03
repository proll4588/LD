import { useState } from "react";
import {
    Container,
    Box,
    TextField,
    Button,
    Typography,
    Card,
    CardContent,
    Alert,
    Step,
    Stepper,
    StepLabel,
    Avatar,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { validateActivationToken, activateUser } from "../services/userService";
import type { ValidateActivationResponse } from "../services/userService";
import SchoolIcon from "@mui/icons-material/School";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

const ActivationPage = () => {
    const [activeStep, setActiveStep] = useState(0);
    const [activationCode, setActivationCode] = useState("");
    const [login, setLogin] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [userInfo, setUserInfo] = useState<ValidateActivationResponse | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const steps = ["Введите код активации", "Создайте логин и пароль", "Завершено"];

    const handleValidateCode = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        try {
            const response = await validateActivationToken(activationCode);
            setUserInfo(response);
            setActiveStep(1);
        } catch (err: any) {
            console.error("Failed to validate code", err);
            setError(err.response?.data?.message || "Неверный код активации");
        } finally {
            setLoading(false);
        }
    };

    const handleActivate = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (password !== confirmPassword) {
            setError("Пароли не совпадают");
            return;
        }

        if (password.length < 8) {
            setError("Пароль должен быть не менее 8 символов");
            return;
        }

        setLoading(true);

        try {
            await activateUser({
                activation_token: activationCode,
                login,
                password,
            });
            setActiveStep(2);
            setTimeout(() => {
                navigate("/login");
            }, 3000);
        } catch (err: any) {
            console.error("Failed to activate", err);
            setError(err.response?.data?.message || "Ошибка при активации аккаунта");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box
            sx={{
                minHeight: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                p: 2,
            }}
        >
            <Container component="main" maxWidth="md">
                <Card
                    elevation={8}
                    sx={{
                        borderRadius: 3,
                        overflow: "hidden",
                    }}
                >
                    <Box
                        sx={{
                            background: "linear-gradient(135deg, #1976d2 0%, #1565c0 100%)",
                            color: "white",
                            p: 4,
                            textAlign: "center",
                        }}
                    >
                        <SchoolIcon sx={{ fontSize: 64, mb: 2 }} />
                        <Typography variant="h4" component="h1" fontWeight={600}>
                            Активация аккаунта
                        </Typography>
                        <Typography variant="body1" sx={{ mt: 1, opacity: 0.9 }}>
                            Добро пожаловать в электронный дневник!
                        </Typography>
                    </Box>
                    <CardContent sx={{ p: 4 }}>
                        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
                            {steps.map((label) => (
                                <Step key={label}>
                                    <StepLabel>{label}</StepLabel>
                                </Step>
                            ))}
                        </Stepper>

                        {error && (
                            <Alert severity="error" sx={{ mb: 3 }}>
                                {error}
                            </Alert>
                        )}

                        {activeStep === 0 && (
                            <Box component="form" onSubmit={handleValidateCode}>
                                <Typography variant="body1" sx={{ mb: 3 }}>
                                    Введите код активации, полученный от администратора школы
                                </Typography>
                                <TextField
                                    fullWidth
                                    label="Код активации"
                                    placeholder="ABC-123"
                                    value={activationCode}
                                    onChange={(e) =>
                                        setActivationCode(e.target.value.toUpperCase())
                                    }
                                    disabled={loading}
                                    sx={{ mb: 3 }}
                                    inputProps={{
                                        style: { textTransform: "uppercase" },
                                    }}
                                />
                                <Button
                                    type="submit"
                                    fullWidth
                                    variant="contained"
                                    size="large"
                                    disabled={loading || !activationCode}
                                >
                                    {loading ? "Проверка..." : "Проверить код"}
                                </Button>
                            </Box>
                        )}

                        {activeStep === 1 && userInfo && (
                            <Box component="form" onSubmit={handleActivate}>
                                <Box sx={{ mb: 3, p: 2, bgcolor: "success.50", borderRadius: 2 }}>
                                    <Typography variant="h6" gutterBottom>
                                        Информация о вашем аккаунте:
                                    </Typography>
                                    <Typography variant="body1">
                                        <strong>ФИО:</strong> {userInfo.last_name} {userInfo.first_name}{" "}
                                        {userInfo.middle_name}
                                    </Typography>
                                    {userInfo.email && (
                                        <Typography variant="body1">
                                            <strong>Email:</strong> {userInfo.email}
                                        </Typography>
                                    )}
                                    <Typography variant="body1">
                                        <strong>Роль:</strong> {userInfo.role}
                                    </Typography>
                                </Box>

                                <Typography variant="body1" sx={{ mb: 2 }}>
                                    Придумайте логин и пароль для входа в систему
                                </Typography>

                                <TextField
                                    fullWidth
                                    label="Логин"
                                    value={login}
                                    onChange={(e) => setLogin(e.target.value)}
                                    disabled={loading}
                                    sx={{ mb: 2 }}
                                    required
                                />
                                <TextField
                                    fullWidth
                                    label="Пароль"
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    disabled={loading}
                                    sx={{ mb: 2 }}
                                    required
                                    helperText="Минимум 8 символов"
                                />
                                <TextField
                                    fullWidth
                                    label="Подтвердите пароль"
                                    type="password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    disabled={loading}
                                    sx={{ mb: 3 }}
                                    required
                                />
                                <Button
                                    type="submit"
                                    fullWidth
                                    variant="contained"
                                    size="large"
                                    disabled={loading || !login || !password || !confirmPassword}
                                >
                                    {loading ? "Активация..." : "Активировать аккаунт"}
                                </Button>
                            </Box>
                        )}

                        {activeStep === 2 && (
                            <Box sx={{ textAlign: "center", py: 4 }}>
                                <Avatar
                                    sx={{
                                        width: 80,
                                        height: 80,
                                        margin: "0 auto",
                                        mb: 3,
                                        bgcolor: "success.main",
                                    }}
                                >
                                    <CheckCircleIcon sx={{ fontSize: 48 }} />
                                </Avatar>
                                <Typography variant="h5" gutterBottom fontWeight={600}>
                                    Аккаунт успешно активирован!
                                </Typography>
                                <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                                    Вы будете перенаправлены на страницу входа через несколько секунд...
                                </Typography>
                                <Button
                                    variant="contained"
                                    size="large"
                                    onClick={() => navigate("/login")}
                                >
                                    Перейти к входу
                                </Button>
                            </Box>
                        )}
                    </CardContent>
                </Card>
            </Container>
        </Box>
    );
};

export default ActivationPage;

