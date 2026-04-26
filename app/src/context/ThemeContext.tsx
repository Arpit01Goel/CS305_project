import { createContext, useContext, useState, type ReactNode } from 'react';
import { ThemeProvider as MuiThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AVAILABLE_THEMES, type ThemeName } from '../themes/themes';
import { THEME_STORAGE_KEY } from '../config/app.config';

interface ThemeContextValue {
    themeName: ThemeName;
    setThemeName: (name: ThemeName) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getStoredTheme(): ThemeName {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    return AVAILABLE_THEMES.some(t => t.name === stored) ? (stored as ThemeName) : 'light';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [themeName, setThemeNameState] = useState<ThemeName>(getStoredTheme);

    const setThemeName = (name: ThemeName) => {
        localStorage.setItem(THEME_STORAGE_KEY, name);
        setThemeNameState(name);
    };

    const activeTheme = AVAILABLE_THEMES.find(t => t.name === themeName)!.theme;

    return (
        <ThemeContext.Provider value={{ themeName, setThemeName }}>
            <MuiThemeProvider theme={activeTheme}>
                <CssBaseline />
                {children}
            </MuiThemeProvider>
        </ThemeContext.Provider>
    );
}

export function useTheme(): ThemeContextValue {
    const ctx = useContext(ThemeContext);
    if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
    return ctx;
}
