import { useState, useEffect, useCallback } from 'react';
import { 
    Box, 
    Drawer, 
    AppBar, 
    Toolbar, 
    Typography, 
    IconButton, 
    Avatar, 
    Menu, 
    MenuItem, 
    List, 
    ListItem, 
    ListItemButton, 
    ListItemIcon, 
    ListItemText, 
    Divider, 
    useTheme, 
    useMediaQuery,
    CircularProgress,
    Stack,
    Chip
} from '@mui/material';
import { Outlet, useNavigate, useLocation, useParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../store';
import MenuIcon from '@mui/icons-material/Menu';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import LogoutIcon from '@mui/icons-material/Logout';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import GradeIcon from '@mui/icons-material/Grade';
import AssignmentIcon from '@mui/icons-material/Assignment';
import NotificationsIcon from '@mui/icons-material/Notifications';
import EventIcon from '@mui/icons-material/Event';
import SchoolIcon from '@mui/icons-material/School';
import { logout } from '../store/slices/authSlice';
import api from '../services/api';
import type { User } from '../types/models';

const drawerWidth = 280;

interface ChildMenuItem {
    text: string;
    path: string;
    icon: React.ReactNode;
}

const ParentChildLayout = () => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    const [mobileOpen, setMobileOpen] = useState(false);
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [child, setChild] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const { user } = useSelector((state: RootState) => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const { childId } = useParams<{ childId: string }>();

    const menuItems: ChildMenuItem[] = childId ? [
        { text: 'Оценки', path: `/parent/child/${childId}/grades`, icon: <GradeIcon /> },
        { text: 'Домашние задания', path: `/parent/child/${childId}/homework`, icon: <AssignmentIcon /> },
        { text: 'Посещаемость', path: `/parent/child/${childId}/attendance`, icon: <EventIcon /> },
        { text: 'Объявления', path: `/parent/child/${childId}/announcements`, icon: <NotificationsIcon /> },
    ] : [];

    // Fetch child information
    const fetchChild = useCallback(async () => {
        if (!childId) return;
        setLoading(true);
        try {
            const response = await api.get(`/users/${childId}`);
            setChild(response.data);
        } catch (err) {
            console.error("Failed to fetch child data", err);
        } finally {
            setLoading(false);
        }
    }, [childId]);

    useEffect(() => {
        fetchChild();
    }, [fetchChild]);

    const handleDrawerToggle = () => {
        setMobileOpen(!mobileOpen);
    };

    const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    const handleLogout = () => {
        dispatch(logout());
        navigate('/login');
        handleMenuClose();
    };

    const handleBackToChildren = () => {
        navigate('/parent');
    };

    const drawer = (
        <Box>
            <Toolbar
                sx={{
                    background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                    color: 'white',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    gap: 1,
                    py: 2,
                }}
            >
                <IconButton
                    onClick={handleBackToChildren}
                    sx={{ 
                        color: 'white',
                        alignSelf: 'flex-start',
                        mb: 1
                    }}
                >
                    <ArrowBackIcon />
                </IconButton>

                {loading ? (
                    <CircularProgress size={24} sx={{ color: 'white' }} />
                ) : child ? (
                    <Stack spacing={1} sx={{ width: '100%' }}>
                        <Stack direction="row" spacing={2} alignItems="center">
                            <Avatar
                                sx={{
                                    bgcolor: 'rgba(255, 255, 255, 0.2)',
                                    width: 48,
                                    height: 48,
                                    fontSize: '1.25rem',
                                    fontWeight: 600,
                                }}
                            >
                                {child.first_name[0]}{child.last_name[0]}
                            </Avatar>
                            <Box>
                                <Typography variant="subtitle1" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
                                    {child.last_name} {child.first_name}
                                </Typography>
                                {child.middle_name && (
                                    <Typography variant="caption" sx={{ opacity: 0.9 }}>
                                        {child.middle_name}
                                    </Typography>
                                )}
                            </Box>
                        </Stack>
                        {child.student_enrollments && child.student_enrollments.length > 0 && (
                            <Chip
                                icon={<SchoolIcon sx={{ fontSize: '1rem' }} />}
                                label={child.student_enrollments[0].class?.name || 'Класс'}
                                size="small"
                                sx={{
                                    bgcolor: 'rgba(255, 255, 255, 0.2)',
                                    color: 'white',
                                    alignSelf: 'flex-start',
                                    '& .MuiChip-icon': {
                                        color: 'white',
                                    }
                                }}
                            />
                        )}
                    </Stack>
                ) : (
                    <Typography variant="body2">Загрузка...</Typography>
                )}
            </Toolbar>
            <Divider />
            <List sx={{ px: 2, py: 2 }}>
                {menuItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    return (
                        <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
                            <ListItemButton
                                component="a"
                                href={item.path}
                                onClick={(e) => {
                                    e.preventDefault();
                                    navigate(item.path);
                                    if (isMobile) {
                                        handleDrawerToggle();
                                    }
                                }}
                                selected={isActive}
                                sx={{
                                    borderRadius: 2,
                                    '&.Mui-selected': {
                                        backgroundColor: theme.palette.primary.main,
                                        color: 'white',
                                        '&:hover': {
                                            backgroundColor: theme.palette.primary.dark,
                                        },
                                        '& .MuiListItemIcon-root': {
                                            color: 'white',
                                        },
                                    },
                                    '&:hover': {
                                        backgroundColor: theme.palette.action.hover,
                                    },
                                }}
                            >
                                <ListItemIcon
                                    sx={{
                                        color: isActive ? 'white' : theme.palette.text.primary,
                                        minWidth: 40,
                                    }}
                                >
                                    {item.icon}
                                </ListItemIcon>
                                <ListItemText
                                    primary={item.text}
                                    primaryTypographyProps={{
                                        fontWeight: isActive ? 600 : 500,
                                    }}
                                />
                            </ListItemButton>
                        </ListItem>
                    );
                })}
            </List>
        </Box>
    );

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh' }}>
            <AppBar
                position="fixed"
                sx={{
                    width: { md: `calc(100% - ${drawerWidth}px)` },
                    ml: { md: `${drawerWidth}px` },
                    bgcolor: 'background.paper',
                    color: 'text.primary',
                    boxShadow: 1,
                }}
            >
                <Toolbar>
                    <IconButton
                        color="inherit"
                        aria-label="open drawer"
                        edge="start"
                        onClick={handleDrawerToggle}
                        sx={{ mr: 2, display: { md: 'none' } }}
                    >
                        <MenuIcon />
                    </IconButton>
                    <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1, fontWeight: 600 }}>
                        {child ? `${child.last_name} ${child.first_name}` : 'Просмотр информации о ребенке'}
                    </Typography>
                    <IconButton
                        size="large"
                        aria-label="account of current user"
                        aria-controls="menu-appbar"
                        aria-haspopup="true"
                        onClick={handleMenuOpen}
                        color="inherit"
                    >
                        <AccountCircleIcon />
                    </IconButton>
                    <Menu
                        id="menu-appbar"
                        anchorEl={anchorEl}
                        anchorOrigin={{
                            vertical: 'bottom',
                            horizontal: 'right',
                        }}
                        keepMounted
                        transformOrigin={{
                            vertical: 'top',
                            horizontal: 'right',
                        }}
                        open={Boolean(anchorEl)}
                        onClose={handleMenuClose}
                    >
                        <MenuItem disabled>
                            <Typography variant="body2" color="text.secondary">
                                {user?.email}
                            </Typography>
                        </MenuItem>
                        <Divider />
                        <MenuItem onClick={handleLogout}>
                            <ListItemIcon>
                                <LogoutIcon fontSize="small" />
                            </ListItemIcon>
                            Выйти
                        </MenuItem>
                    </Menu>
                </Toolbar>
            </AppBar>
            <Box
                component="nav"
                sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}
            >
                <Drawer
                    variant="temporary"
                    open={mobileOpen}
                    onClose={handleDrawerToggle}
                    ModalProps={{
                        keepMounted: true,
                    }}
                    sx={{
                        display: { xs: 'block', md: 'none' },
                        '& .MuiDrawer-paper': {
                            boxSizing: 'border-box',
                            width: drawerWidth,
                        },
                    }}
                >
                    {drawer}
                </Drawer>
                <Drawer
                    variant="permanent"
                    sx={{
                        display: { xs: 'none', md: 'block' },
                        '& .MuiDrawer-paper': {
                            boxSizing: 'border-box',
                            width: drawerWidth,
                            borderRight: `1px solid ${theme.palette.divider}`,
                        },
                    }}
                    open
                >
                    {drawer}
                </Drawer>
            </Box>
            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    p: 3,
                    width: { md: `calc(100% - ${drawerWidth}px)` },
                    mt: 8,
                    bgcolor: 'background.default',
                    minHeight: 'calc(100vh - 64px)',
                }}
            >
                <Outlet />
            </Box>
        </Box>
    );
};

export default ParentChildLayout;

