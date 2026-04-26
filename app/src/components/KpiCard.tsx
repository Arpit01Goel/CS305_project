import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import type { SvgIconComponent } from '@mui/icons-material';

interface KpiCardProps {
    label: string;
    value: string | number;
    Icon: SvgIconComponent;
    color?: string;
}

/**
 * KpiCard — Single Responsibility: render a single KPI metric.
 * All formatting is the caller's concern; this component only renders.
 */
export default function KpiCard({ label, value, Icon, color = 'primary.main' }: KpiCardProps) {
    return (
        <Card variant="outlined" className="kpi-info">
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2, p: '16px !important' }}>
                <Box sx={{ color, display: 'flex' }}>
                    <Icon fontSize="large" />
                </Box>
                <Box>
                    <Typography variant="h5" sx={{ fontWeight: 700, lineHeight: 1.2 }}>{value}</Typography>
                    <Typography variant="caption" color="text.secondary">{label}</Typography>
                </Box>
            </CardContent>
        </Card>
    );
}
