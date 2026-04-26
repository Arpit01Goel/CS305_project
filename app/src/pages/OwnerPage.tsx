import { useState } from 'react';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import InventoryIcon from '@mui/icons-material/Inventory';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import BarChartIcon from '@mui/icons-material/BarChart';

import Layout from '../components/Layout';
import KpiCard from '../components/KpiCard';
import DataTable from '../components/DataTable';
import { useApp } from '../context/AppContext';
import type { AuditEntry } from '../types';
import { APP_CONFIG, MONTHLY_CHART_DATA, PENDING_STATUSES } from '../config/app.config';
import { jsPDF } from 'jspdf';

type OrdersState = ReturnType<typeof useApp>['state']['orders'];
type AuditState = ReturnType<typeof useApp>['state']['audit'];

function generateOwnerReport(orders: OrdersState, audit: AuditState): void {
    const doc = new jsPDF();
    doc.setFontSize(20); doc.setTextColor(30, 40, 80);
    doc.text(`${APP_CONFIG.name} — Business Report`, 14, 20);
    doc.setFontSize(10); doc.setTextColor(100);
    doc.text(`Generated: ${new Date().toLocaleString('en-IN')}`, 14, 28);
    doc.line(14, 32, 196, 32);

    const total = orders.length;
    const delivered = orders.filter(o => o.status === 'Delivered').length;
    const inTransit = orders.filter(o => o.status === 'Dispatched').length;
    const revenue = orders.filter(o => o.status === 'Delivered').reduce((s, o) => s + (o.billingAmount ?? 0), 0);

    let y = 42;
    doc.setFontSize(13); doc.setTextColor(30);
    doc.text('Executive Summary', 14, y); y += 8;
    doc.setFontSize(10); doc.setTextColor(80);
    doc.text(`Total Orders: ${total}`, 14, y); y += 6;
    doc.text(`Delivered: ${delivered}`, 14, y); y += 6;
    doc.text(`In Transit: ${inTransit}`, 14, y); y += 6;
    doc.text(`Total Revenue: Rs.${revenue.toLocaleString('en-IN')}`, 14, y); y += 10;

    doc.setFontSize(13); doc.setTextColor(30);
    doc.text('Recent Audit Trail', 14, y); y += 8;
    doc.setFontSize(9); doc.setTextColor(80);
    audit.slice(0, 10).forEach(entry => {
        if (y > 270) { doc.addPage(); y = 20; }
        doc.text(`[${entry.timestamp}] ${entry.userId} (${entry.role}): ${entry.details}`, 14, y);
        y += 6;
    });
    doc.save(`${APP_CONFIG.pdfFilenamePrefix}-owner-report-${Date.now()}.pdf`);
}

function DeliveriesBarChart() {
    const maxVal = Math.max(...MONTHLY_CHART_DATA.map(d => d.deliveries));
    return (
        <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 1.5, height: 140, px: 1 }}>
            {MONTHLY_CHART_DATA.map(({ month, deliveries }) => (
                <Box key={month} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, height: '100%', justifyContent: 'flex-end' }}>
                    <Typography variant="caption">{deliveries}</Typography>
                    <Box sx={{
                        width: '100%', bgcolor: 'primary.main', borderRadius: '4px 4px 0 0',
                        height: `${(deliveries / maxVal) * 100}%`, opacity: 0.8,
                    }} />
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>{month}</Typography>
                </Box>
            ))}
        </Box>
    );
}

export default function OwnerPage() {
    const { state } = useApp();
    const [tab, setTab] = useState(0);

    const orders = state.orders;
    const total = orders.length;
    const delivered = orders.filter(o => o.status === 'Delivered').length;
    const inTransit = orders.filter(o => o.status === 'Dispatched').length;
    const pending = orders.filter(o => PENDING_STATUSES.includes(o.status)).length;
    const revenue = orders.filter(o => o.status === 'Delivered').reduce((s, o) => s + (o.billingAmount ?? 0), 0);
    const rate = total > 0 ? Math.round((delivered / total) * 100) : 0;

    const statusBreakdown = [
        { label: 'Delivered', count: delivered, color: 'success' as const },
        { label: 'Dispatched', count: inTransit, color: 'primary' as const },
        { label: 'Processing', count: orders.filter(o => o.status === 'Processing').length, color: 'info' as const },
        { label: 'Created', count: orders.filter(o => o.status === 'Created').length, color: 'default' as const },
        { label: 'Waitlisted', count: orders.filter(o => o.status === 'Waitlisted').length, color: 'warning' as const },
    ];

    const auditColumns = [
        { key: 'ts', label: 'Timestamp', render: (e: AuditEntry) => <Typography variant="caption" sx={{ fontFamily: 'monospace' }}>{e.timestamp}</Typography> },
        { key: 'user', label: 'User', render: (e: AuditEntry) => <Typography variant="body2" sx={{ fontWeight: 600 }}>{e.userId}</Typography> },
        { key: 'role', label: 'Role', render: (e: AuditEntry) => <Chip label={e.role} size="small" variant="outlined" /> },
        { key: 'action', label: 'Action', render: (e: AuditEntry) => <Chip label={e.action} size="small" color="primary" variant="outlined" /> },
        { key: 'details', label: 'Details', render: (e: AuditEntry) => <Typography variant="caption">{e.details}</Typography> },
    ];

    return (
        <Layout title="Owner Dashboard">
            <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid size={{ xs: 6, md: 2 }}><KpiCard label="Total Orders" value={total} Icon={InventoryIcon} /></Grid>
                <Grid size={{ xs: 6, md: 2 }}><KpiCard label="Delivered" value={delivered} Icon={CheckCircleOutlineIcon} color="success.main" /></Grid>
                <Grid size={{ xs: 6, md: 2 }}><KpiCard label="In Transit" value={inTransit} Icon={LocalShippingIcon} color="primary.main" /></Grid>
                <Grid size={{ xs: 6, md: 2 }}><KpiCard label="Pending" value={pending} Icon={HourglassEmptyIcon} color="warning.main" /></Grid>
                <Grid size={{ xs: 6, md: 2 }}><KpiCard label="Delivery Rate" value={`${rate}%`} Icon={TrendingUpIcon} color="success.main" /></Grid>
                <Grid size={{ xs: 6, md: 2 }}><KpiCard label="Revenue" value={`Rs.${(revenue / 1000).toFixed(0)}K`} Icon={AttachMoneyIcon} color="success.main" /></Grid>
            </Grid>

            <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                <Tabs value={tab} onChange={(_e, v) => setTab(v)}>
                    <Tab label="Reports" icon={<BarChartIcon />} iconPosition="start" />
                    <Tab label="Audit Trail" />
                </Tabs>
                <Button variant="outlined" startIcon={<PictureAsPdfIcon />} sx={{ ml: 'auto' }}
                    onClick={() => generateOwnerReport(state.orders, state.audit)}>
                    Export Full Report
                </Button>
            </Box>

            {tab === 0 && (
                <Grid container spacing={2}>
                    <Grid size={{ xs: 12, md: 8 }}>
                        <Card variant="outlined">
                            <CardContent>
                                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>Monthly Deliveries (Last 6 Months)</Typography>
                                <DeliveriesBarChart />
                                <Box sx={{ display: 'flex', gap: 3, mt: 1.5, justifyContent: 'center' }}>
                                    <Typography variant="caption" color="text.secondary">
                                        Peak: <strong>{MONTHLY_CHART_DATA.reduce((a, b) => a.deliveries > b.deliveries ? a : b).month} — {Math.max(...MONTHLY_CHART_DATA.map(d => d.deliveries))}</strong>
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        Avg: <strong>{Math.round(MONTHLY_CHART_DATA.reduce((s, d) => s + d.deliveries, 0) / MONTHLY_CHART_DATA.length)} / mo</strong>
                                    </Typography>
                                </Box>
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid size={{ xs: 12, md: 4 }}>
                        <Card variant="outlined">
                            <CardContent>
                                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>Status Breakdown</Typography>
                                {statusBreakdown.map(({ label, count, color }) => (
                                    <Box key={label} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.75, borderBottom: '1px solid', borderColor: 'divider' }}>
                                        <Typography variant="body2">{label}</Typography>
                                        <Chip label={count} size="small" color={color} />
                                    </Box>
                                ))}
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            )}

            {tab === 1 && (
                state.audit.length === 0
                    ? <Alert severity="info">No audit entries found.</Alert>
                    : <DataTable columns={auditColumns} rows={state.audit} rowKey={e => e.id} />
            )}
        </Layout>
    );
}
