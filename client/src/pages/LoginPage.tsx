import {
    Container,
    Box,
    TextField,
    Button,
    Typography,
    Card,
    CardContent,
    Alert,
    Divider,
    Link,
} from "@mui/material";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import { login as loginService } from "../services/authService";
import { setCredentials } from "../store/slices/authSlice";
import SchoolIcon from "@mui/icons-material/School";
import VpnKeyIcon from "@mui/icons-material/VpnKey";

const LoginPage = () => {
    const [login, setLogin] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError(null);
        setLoading(true);

        try {
            const { access_token, user } = await loginService(login, password);
            dispatch(setCredentials({ user, token: access_token }));
            navigate("/");
        } catch (err: unknown) {
            console.error("Failed to login", err);
            const errorMessage =
                (err as { response?: { data?: { message?: string } } }).response
                    ?.data?.message || "Неверный логин или пароль";
            setError(errorMessage);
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
            <Container component="main" maxWidth="sm">
                <Card
                    elevation={8}
                    sx={{
                        borderRadius: 3,
                        overflow: "hidden",
                    }}
                >
                    <Box
                        sx={{
                            background:
                                "linear-gradient(135deg, #1976d2 0%, #1565c0 100%)",
                            color: "white",
                            p: 4,
                            textAlign: "center",
                        }}
                    >
                        <SchoolIcon sx={{ fontSize: 64, mb: 2 }} />
                        <Typography
                            variant="h4"
                            component="h1"
                            fontWeight={600}
                        >
                            Электронный дневник
                        </Typography>
                        <Typography
                            variant="body1"
                            sx={{ mt: 1, opacity: 0.9 }}
                        >
                            Войдите в систему для продолжения
                        </Typography>
                    </Box>
                    <CardContent sx={{ p: 4 }}>
                        {error && (
                            <Alert severity="error" sx={{ mb: 3 }}>
                                {error}
                            </Alert>
                        )}
                        <Box
                            component="form"
                            onSubmit={handleSubmit}
                            noValidate
                        >
                            <TextField
                                margin="normal"
                                required
                                fullWidth
                                id="login"
                                label="Логин"
                                name="login"
                                autoFocus
                                value={login}
                                onChange={(e) => setLogin(e.target.value)}
                                disabled={loading}
                            />
                            <TextField
                                margin="normal"
                                required
                                fullWidth
                                name="password"
                                label="Пароль"
                                type="password"
                                id="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                disabled={loading}
                            />
                            <Button
                                type="submit"
                                fullWidth
                                variant="contained"
                                size="large"
                                disabled={loading}
                                sx={{
                                    mt: 3,
                                    mb: 2,
                                    py: 1.5,
                                    fontSize: "1rem",
                                }}
                            >
                                {loading ? "Вход..." : "Войти"}
                            </Button>

                            <Divider sx={{ my: 2 }}>или</Divider>

                            <Box sx={{ textAlign: "center" }}>
                                <Link
                                    component={RouterLink}
                                    to="/activate"
                                    sx={{
                                        display: "inline-flex",
                                        alignItems: "center",
                                        gap: 1,
                                        textDecoration: "none",
                                        color: "primary.main",
                                        fontSize: "1rem",
                                        fontWeight: 500,
                                        "&:hover": {
                                            textDecoration: "underline",
                                        },
                                    }}
                                >
                                    <VpnKeyIcon />
                                    Активировать аккаунт по коду
                                </Link>
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                    sx={{ mt: 1 }}
                                >
                                    Есть код активации или забыли пароль?
                                </Typography>
                            </Box>
                        </Box>
                    </CardContent>
                </Card>
            </Container>
        </Box>
    );
};

export default LoginPage;
