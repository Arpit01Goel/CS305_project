import { createTheme } from '@mui/material/styles';
import type { Theme } from '@mui/material/styles';

const base = {
    fontFamily: '"Inter", "Roboto", "Helvetica Neue", Arial, sans-serif',
    h6: { fontWeight: 700 },
    button: { textTransform: 'none' as const, fontWeight: 600 },
};

const r = (n: number) => ({ borderRadius: n });

// ─── Light themes ─────────────────────────────────────────────────────────────

export const lightTheme: Theme = createTheme({ palette: { mode: 'light', primary: { main: '#1565C0' }, secondary: { main: '#0277BD' }, background: { default: '#F5F7FA', paper: '#FFFFFF' }, text: { primary: '#1A1A2E', secondary: '#555770' } }, typography: base, shape: r(10) });

export const cupcakeTheme: Theme = createTheme({ palette: { mode: 'light', primary: { main: '#65C3C8' }, secondary: { main: '#EF9FBC' }, background: { default: '#FAF7F5', paper: '#FFFFFF' }, text: { primary: '#291334', secondary: '#65437A' } }, typography: base, shape: r(14) });

export const bumblebeeTheme: Theme = createTheme({ palette: { mode: 'light', primary: { main: '#E0A82E' }, secondary: { main: '#F9D72F' }, background: { default: '#FFFFFF', paper: '#F8F8F8' }, text: { primary: '#181830', secondary: '#4B4B67' } }, typography: base, shape: r(8) });

export const emeraldTheme: Theme = createTheme({ palette: { mode: 'light', primary: { main: '#66BB6A' }, secondary: { main: '#42A5F5' }, background: { default: '#F1F8F1', paper: '#FFFFFF' }, text: { primary: '#2D3748', secondary: '#718096' } }, typography: base, shape: r(10) });

export const corporateTheme: Theme = createTheme({ palette: { mode: 'light', primary: { main: '#4B6CB7' }, secondary: { main: '#182848' }, background: { default: '#F0F2F5', paper: '#FFFFFF' }, text: { primary: '#1A202C', secondary: '#4A5568' } }, typography: base, shape: r(4) });

export const gardenTheme: Theme = createTheme({ palette: { mode: 'light', primary: { main: '#5C7F37' }, secondary: { main: '#E96D71' }, background: { default: '#F8F5F2', paper: '#FFFEF9' }, text: { primary: '#1F2D1F', secondary: '#607858' } }, typography: base, shape: r(12) });

export const aquaTheme: Theme = createTheme({ palette: { mode: 'light', primary: { main: '#00B4D8' }, secondary: { main: '#90E0EF' }, background: { default: '#E8F9FF', paper: '#FFFFFF' }, text: { primary: '#023E54', secondary: '#0077A8' } }, typography: base, shape: r(10) });

export const pastelTheme: Theme = createTheme({ palette: { mode: 'light', primary: { main: '#D1A8E0' }, secondary: { main: '#F9C6D0' }, background: { default: '#FFF9FE', paper: '#FFFFFF' }, text: { primary: '#4A3858', secondary: '#917FA6' } }, typography: base, shape: r(16) });

export const lofiTheme: Theme = createTheme({ palette: { mode: 'light', primary: { main: '#0D0D0D' }, secondary: { main: '#404040' }, background: { default: '#FFFFFF', paper: '#F5F5F5' }, text: { primary: '#0D0D0D', secondary: '#404040' } }, typography: base, shape: r(2) });

export const wireframeTheme: Theme = createTheme({ palette: { mode: 'light', primary: { main: '#B5B5B5' }, secondary: { main: '#888888' }, background: { default: '#FFFFFF', paper: '#F9F9F9' }, text: { primary: '#1A1A1A', secondary: '#666666' } }, typography: base, shape: r(2) });

export const solarizedTheme: Theme = createTheme({ palette: { mode: 'light', primary: { main: '#268BD2' }, secondary: { main: '#2AA198' }, background: { default: '#FDF6E3', paper: '#EEE8D5' }, text: { primary: '#073642', secondary: '#586E75' } }, typography: base, shape: r(8) });

export const valentineTheme: Theme = createTheme({ palette: { mode: 'light', primary: { main: '#E96D9B' }, secondary: { main: '#A991F7' }, background: { default: '#FAE6F0', paper: '#FFFFFF' }, text: { primary: '#45224E', secondary: '#8A426F' } }, typography: base, shape: r(14) });

export const retroTheme: Theme = createTheme({ palette: { mode: 'light', primary: { main: '#EF9C3C' }, secondary: { main: '#DC8850' }, background: { default: '#E4D8B4', paper: '#F2E8CC' }, text: { primary: '#282425', secondary: '#5C4A39' } }, typography: base, shape: r(10) });

export const fantasyTheme: Theme = createTheme({ palette: { mode: 'light', primary: { main: '#6E00FF' }, secondary: { main: '#FF005C' }, background: { default: '#F5F0FF', paper: '#FFFFFF' }, text: { primary: '#1A0047', secondary: '#6B35A6' } }, typography: base, shape: r(12) });

export const autumnTheme: Theme = createTheme({ palette: { mode: 'light', primary: { main: '#8C0327' }, secondary: { main: '#D85251' }, background: { default: '#F7EFE8', paper: '#FFFFFF' }, text: { primary: '#2E1A0E', secondary: '#7A4A33' } }, typography: base, shape: r(8) });

export const acidTheme: Theme = createTheme({ palette: { mode: 'light', primary: { main: '#FF00F5' }, secondary: { main: '#FF7900' }, background: { default: '#F0FFF0', paper: '#FFFFFF' }, text: { primary: '#1A001A', secondary: '#5C005C' } }, typography: base, shape: r(10) });

export const lemonadTheme: Theme = createTheme({ palette: { mode: 'light', primary: { main: '#519903' }, secondary: { main: '#E9E92F' }, background: { default: '#F9FFE5', paper: '#FFFFFF' }, text: { primary: '#1A2B00', secondary: '#3D5400' } }, typography: base, shape: r(8) });

// ─── Dark themes ──────────────────────────────────────────────────────────────

export const darkTheme: Theme = createTheme({ palette: { mode: 'dark', primary: { main: '#90CAF9' }, secondary: { main: '#80DEEA' }, background: { default: '#0D1117', paper: '#161B22' }, text: { primary: '#E6EDF3', secondary: '#8B949E' } }, typography: base, shape: r(10) });

export const oceanTheme: Theme = createTheme({ palette: { mode: 'dark', primary: { main: '#00B4D8' }, secondary: { main: '#48CAE4' }, background: { default: '#03045E', paper: '#023E8A' }, text: { primary: '#CAF0F8', secondary: '#90E0EF' } }, typography: base, shape: r(12) });

export const syntwaveTheme: Theme = createTheme({ palette: { mode: 'dark', primary: { main: '#E779C1' }, secondary: { main: '#58C7F3' }, background: { default: '#1A103C', paper: '#221455' }, text: { primary: '#F9F7FF', secondary: '#D4B8FA' } }, typography: base, shape: r(10) });

export const halloweenTheme: Theme = createTheme({ palette: { mode: 'dark', primary: { main: '#FF8C00' }, secondary: { main: '#6D003A' }, background: { default: '#120F0E', paper: '#1E170D' }, text: { primary: '#F2F2F2', secondary: '#BBA989' } }, typography: base, shape: r(8) });

export const forestTheme: Theme = createTheme({ palette: { mode: 'dark', primary: { main: '#1EB854' }, secondary: { main: '#1DB88E' }, background: { default: '#171212', paper: '#1F1F1F' }, text: { primary: '#D4DAD4', secondary: '#7A9E7A' } }, typography: base, shape: r(10) });

export const luxuryTheme: Theme = createTheme({ palette: { mode: 'dark', primary: { main: '#CFB53B' }, secondary: { main: '#E0E0E0' }, background: { default: '#09090B', paper: '#18181B' }, text: { primary: '#F5E6CA', secondary: '#A0906C' } }, typography: base, shape: r(6) });

export const draculaTheme: Theme = createTheme({ palette: { mode: 'dark', primary: { main: '#FF79C6' }, secondary: { main: '#BD93F9' }, background: { default: '#282A36', paper: '#363949' }, text: { primary: '#F8F8F2', secondary: '#6272A4' } }, typography: base, shape: r(10) });

export const nightTheme: Theme = createTheme({ palette: { mode: 'dark', primary: { main: '#38BDF8' }, secondary: { main: '#818CF8' }, background: { default: '#0F172A', paper: '#1E293B' }, text: { primary: '#CBD5E1', secondary: '#64748B' } }, typography: base, shape: r(10) });

export const coffeeTheme: Theme = createTheme({ palette: { mode: 'dark', primary: { main: '#DB924B' }, secondary: { main: '#263E3F' }, background: { default: '#20150C', paper: '#2A1F14' }, text: { primary: '#F0E6D7', secondary: '#A0826B' } }, typography: base, shape: r(8) });

export const businessTheme: Theme = createTheme({ palette: { mode: 'dark', primary: { main: '#1C4E80' }, secondary: { main: '#7C909A' }, background: { default: '#1A1A2E', paper: '#22223B' }, text: { primary: '#D0D5DD', secondary: '#7C909A' } }, typography: base, shape: r(4) });

export const dimTheme: Theme = createTheme({ palette: { mode: 'dark', primary: { main: '#9FE88D' }, secondary: { main: '#FF7D5C' }, background: { default: '#2A303C', paper: '#242933' }, text: { primary: '#A6ADBA', secondary: '#6B7280' } }, typography: base, shape: r(10) });

export const auroraTheme: Theme = createTheme({ palette: { mode: 'dark', primary: { main: '#A3E635' }, secondary: { main: '#22D3EE' }, background: { default: '#003220', paper: '#00432A' }, text: { primary: '#E0FFE0', secondary: '#86C988' } }, typography: base, shape: r(12) });

// ─── Theme registry ───────────────────────────────────────────────────────────

export type ThemeName =
    | 'light' | 'cupcake' | 'bumblebee' | 'emerald' | 'corporate' | 'garden'
    | 'aqua' | 'pastel' | 'lofi' | 'wireframe' | 'solarized' | 'valentine'
    | 'retro' | 'fantasy' | 'autumn' | 'acid' | 'lemonade'
    | 'dark' | 'ocean' | 'synthwave' | 'halloween' | 'forest' | 'luxury'
    | 'dracula' | 'night' | 'coffee' | 'business' | 'dim' | 'aurora';

export const AVAILABLE_THEMES: { name: ThemeName; label: string; theme: Theme }[] = [
    // ─ Light ─
    { name: 'light', label: '☀️ Light', theme: lightTheme },
    { name: 'cupcake', label: '🧁 Cupcake', theme: cupcakeTheme },
    { name: 'bumblebee', label: '🐝 Bumblebee', theme: bumblebeeTheme },
    { name: 'emerald', label: '💚 Emerald', theme: emeraldTheme },
    { name: 'corporate', label: '🏢 Corporate', theme: corporateTheme },
    { name: 'garden', label: '🌸 Garden', theme: gardenTheme },
    { name: 'aqua', label: '🐠 Aqua', theme: aquaTheme },
    { name: 'pastel', label: '🎀 Pastel', theme: pastelTheme },
    { name: 'lofi', label: '📻 Lo-Fi', theme: lofiTheme },
    { name: 'wireframe', label: '🖍 Wireframe', theme: wireframeTheme },
    { name: 'solarized', label: '🌅 Solarized', theme: solarizedTheme },
    { name: 'valentine', label: '💖 Valentine', theme: valentineTheme },
    { name: 'retro', label: '📺 Retro', theme: retroTheme },
    { name: 'fantasy', label: '🔮 Fantasy', theme: fantasyTheme },
    { name: 'autumn', label: '🍂 Autumn', theme: autumnTheme },
    { name: 'acid', label: '🧪 Acid', theme: acidTheme },
    { name: 'lemonade', label: '🍋 Lemonade', theme: lemonadTheme },
    // ─ Dark ─
    { name: 'dark', label: '🌑 Dark', theme: darkTheme },
    { name: 'ocean', label: '🌊 Ocean', theme: oceanTheme },
    { name: 'synthwave', label: '🌃 Synthwave', theme: syntwaveTheme },
    { name: 'halloween', label: '🎃 Halloween', theme: halloweenTheme },
    { name: 'forest', label: '🌲 Forest', theme: forestTheme },
    { name: 'luxury', label: '💎 Luxury', theme: luxuryTheme },
    { name: 'dracula', label: '🧛 Dracula', theme: draculaTheme },
    { name: 'night', label: '🌙 Night', theme: nightTheme },
    { name: 'coffee', label: '☕ Coffee', theme: coffeeTheme },
    { name: 'business', label: '📊 Business', theme: businessTheme },
    { name: 'dim', label: '🔅 Dim', theme: dimTheme },
    { name: 'aurora', label: '🌌 Aurora', theme: auroraTheme },
];
