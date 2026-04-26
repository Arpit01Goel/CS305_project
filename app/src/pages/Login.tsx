import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';

import Alert from '@mui/material/Alert';
import Divider from '@mui/material/Divider';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';

import { useApp } from '../context/AppContext';
import { authApi } from '../api';
import type { Role } from '../types';
import {
    APP_CONFIG,
    ROLE_LABELS,
    ROLE_PATHS,
    ROLE_DEMO_USERNAMES,
    DEMO_PASSWORD,
} from '../config/app.config';

const ROLES: Role[] = ['operations', 'warehouse', 'dispatcher', 'driver', 'finance', 'owner'];

export default function Login() {
    const { dispatch } = useApp();
    const navigate = useNavigate();
    const [selectedRole, setSelectedRole] = useState<Role | null>(null);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleRoleSelect = (role: Role) => {
        setSelectedRole(role);
        setUsername(ROLE_DEMO_USERNAMES[role]);
        setPassword(DEMO_PASSWORD);
        setError('');
    };

    const handleSubmit = async () => {
        if (!username || !password) return;
        setLoading(true);
        setError('');
        try {
            const user = await authApi.login(username, password);
            dispatch({ type: 'LOGIN', user });
            navigate(ROLE_PATHS[user.role as Role]);
        } catch {
            setError('Invalid credentials. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const canSubmit = username.trim().length > 0 && password.length > 0 && !loading;

    return (
        <Box sx={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: 'background.default',
            p: 2,
        }}>
            <Card sx={{ width: '100%', maxWidth: 480 }} elevation={4}>
                <CardContent sx={{ p: 4 }}>
                    {/* Header */}
                    <Box sx={{ textAlign: 'center', mb: 3 }}>
                        <Typography variant="h4" sx={{ fontWeight: 700 }} gutterBottom>
                            {APP_CONFIG.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            {APP_CONFIG.tagline}
                        </Typography>
                    </Box>

                    <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                        Select your role
                    </Typography>

                    {/* Role selector */}
                    <ToggleButtonGroup
                        value={selectedRole}
                        exclusive
                        onChange={(_e, val) => { if (val) handleRoleSelect(val); }}
                        sx={{ mb: 3 }}
                    >
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                            {ROLES.map(role => (
                                <Box key={role} sx={{ width: 'calc(50% - 4px)' }}>
                                    <ToggleButton
                                        value={role}
                                        fullWidth
                                        size="small"
                                        sx={{ textTransform: 'none', justifyContent: 'flex-start', px: 1.5 }}
                                    >
                                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                            {ROLE_LABELS[role]}
                                        </Typography>
                                    </ToggleButton>
                                </Box>
                            ))}
                        </Box>
                    </ToggleButtonGroup>

                    <Divider sx={{ mb: 3 }} />

                    {/* Credential fields */}
                    <TextField
                        fullWidth
                        label="Username"
                        id="login-username"
                        value={username}
                        onChange={e => setUsername(e.target.value)}
                        autoComplete="username"
                        placeholder="e.g. meera"
                        size="small"
                        sx={{ mb: 2 }}
                        slotProps={{ htmlInput: { 'data-testid': 'username-input' } }}
                    />
                    <TextField
                        fullWidth
                        label="Password"
                        id="login-password"
                        type="password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        autoComplete="current-password"
                        placeholder="demo123"
                        size="small"
                        sx={{ mb: 3 }}
                    />

                    {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

                    <Button
                        id="login-submit"
                        fullWidth
                        variant="contained"
                        size="large"
                        onClick={handleSubmit}
                        disabled={!canSubmit}
                    >
                        {loading ? 'Signing in...' : 'Enter Portal'}
                    </Button>

                    <Typography variant="caption" color="text.secondary"
                        sx={{ display: 'block', textAlign: 'center', mt: 2 }}>
                        All demo accounts use password <strong>{DEMO_PASSWORD}</strong>
                    </Typography>
                </CardContent>
            </Card>
        </Box>
    );
}
