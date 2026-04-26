import { type ReactNode } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Divider from '@mui/material/Divider';
import Avatar from '@mui/material/Avatar';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import LogoutIcon from '@mui/icons-material/Logout';
import PaletteIcon from '@mui/icons-material/Palette';

import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { ROLE_LABELS, ROLE_NAV_CONFIG, APP_CONFIG } from '../config/app.config';
import { AVAILABLE_THEMES } from '../themes/themes';

const DRAWER_WIDTH = 240;

interface LayoutProps {
    children: ReactNode;
    title: string;
}

export default function Layout({ children, title }: LayoutProps) {
    const { state, dispatch } = useApp();
    const { themeName, setThemeName } = useTheme();
    const navigate = useNavigate();
    const location = useLocation();
    const user = state.currentUser;

    if (!user) return null;

    const navItems = ROLE_NAV_CONFIG[user.role];
    const initials = user.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase();

    const handleLogout = () => {
        dispatch({ type: 'LOGOUT' });
        navigate('/login');
    };

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh' }}>
            {/* Sidebar */}
            <Drawer
                variant="permanent"
                sx={{
                    width: DRAWER_WIDTH,
                    flexShrink: 0,
                    '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' },
                }}
            >
                <Toolbar sx={{ flexDirection: 'column', alignItems: 'flex-start', py: 2, gap: 0.5 }}>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>{APP_CONFIG.name}</Typography>
                    <Typography variant="caption" color="text.secondary">{APP_CONFIG.tagline}</Typography>
                </Toolbar>
                <Divider />

                {/* User info */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2, py: 1.5 }}>
                    <Avatar sx={{ width: 36, height: 36, fontSize: 14 }}>{initials}</Avatar>
                    <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>{user.name}</Typography>
                        <Typography variant="caption" color="text.secondary">{ROLE_LABELS[user.role]}</Typography>
                    </Box>
                </Box>
                <Divider />

                {/* Navigation */}
                <List dense sx={{ flex: 1, pt: 1 }}>
                    {navItems.map(item => (
                        <ListItemButton
                            key={item.path}
                            selected={location.pathname === item.path}
                            onClick={() => navigate(item.path)}
                            sx={{ borderRadius: 1, mx: 1, mb: 0.5 }}
                        >
                            <ListItemText primary={item.label} />
                        </ListItemButton>
                    ))}
                </List>

                <Divider />
                <Box sx={{ p: 1 }}>
                    <Button
                        fullWidth
                        startIcon={<LogoutIcon />}
                        color="error"
                        onClick={handleLogout}
                        size="small"
                    >
                        Logout
                    </Button>
                </Box>
            </Drawer>

            {/* Main content area */}
            <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                <AppBar position="static" color="default" elevation={1}>
                    <Toolbar>
                        <Typography variant="h6" sx={{ fontWeight: 600, flexGrow: 1 }}>
                            {title}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ mr: 2 }}>
                            {new Date().toLocaleDateString('en-IN', {
                                weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
                            })}
                        </Typography>
                        <Tooltip title="Switch theme">
                            <PaletteIcon fontSize="small" sx={{ mr: 0.5, color: 'text.secondary' }} />
                        </Tooltip>
                        <Select
                            size="small"
                            value={themeName}
                            onChange={e => setThemeName(e.target.value as typeof themeName)}
                            variant="outlined"
                            sx={{ minWidth: 110, mr: 1 }}
                        >
                            {AVAILABLE_THEMES.map(t => (
                                <MenuItem key={t.name} value={t.name}>{t.label}</MenuItem>
                            ))}
                        </Select>
                    </Toolbar>
                </AppBar>

                <Box component="main" sx={{ flexGrow: 1, p: 3, bgcolor: 'background.default' }}>
                    {children}
                </Box>
            </Box>
        </Box>
    );
}
