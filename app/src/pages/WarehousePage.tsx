import { useState } from 'react';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableContainer from '@mui/material/TableContainer';
import Paper from '@mui/material/Paper';
import Chip from '@mui/material/Chip';
import WarehouseIcon from '@mui/icons-material/Warehouse';
import InboxIcon from '@mui/icons-material/MoveToInbox';
import PauseCircleIcon from '@mui/icons-material/PauseCircle';
import SettingsIcon from '@mui/icons-material/Settings';

import Layout from '../components/Layout';
import KpiCard from '../components/KpiCard';
import StatusChip from '../components/StatusChip';
import { useApp } from '../context/AppContext';
import type { Order } from '../types';

export default function WarehousePage() {
    const { state, apiUpdateStatus } = useApp();
    const [tab, setTab] = useState(0);

    const incoming = state.orders.filter(o => o.status === 'Created');
    const waitlisted = state.orders.filter(o => o.status === 'Waitlisted').length;
    const processing = state.orders.filter(o => o.status === 'Processing').length;

    const handleAction = (order: Order, status: 'Processing' | 'Waitlisted') => {
        apiUpdateStatus(order.id, status).catch(console.error);
    };

    return (
        <Layout title="Warehouse Dashboard">
            <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid size={{ xs: 6, md: 3 }}><KpiCard label="Incoming Orders" value={incoming.length} Icon={InboxIcon} /></Grid>
                <Grid size={{ xs: 6, md: 3 }}><KpiCard label="Waitlisted" value={waitlisted} Icon={PauseCircleIcon} color="warning.main" /></Grid>
                <Grid size={{ xs: 6, md: 3 }}><KpiCard label="Processing" value={processing} Icon={SettingsIcon} color="info.main" /></Grid>
                <Grid size={{ xs: 6, md: 3 }}><KpiCard label="Warehouses" value={state.warehouses.length} Icon={WarehouseIcon} color="secondary.main" /></Grid>
            </Grid>

            <Tabs value={tab} onChange={(_e, v) => setTab(v)} sx={{ mb: 2 }}>
                <Tab label="Incoming Orders" />
                <Tab label="Stock Levels" />
            </Tabs>

            {tab === 0 && (
                <TableContainer component={Paper} variant="outlined">
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                {['Order ID', 'Client', 'Origin', 'Items', 'Qty', 'Status', 'Actions'].map(h => (
                                    <TableCell key={h} sx={{ fontWeight: 700 }}>{h}</TableCell>
                                ))}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {state.orders.filter(o => ['Created', 'Waitlisted', 'Processing'].includes(o.status)).map(order => (
                                <TableRow key={order.id} hover>
                                    <TableCell><Typography variant="caption" sx={{ fontFamily: 'monospace' }}>{order.id}</Typography></TableCell>
                                    <TableCell><Typography variant="body2" sx={{ fontWeight: 600 }}>{order.clientName}</Typography></TableCell>
                                    <TableCell>{order.originWarehouse}</TableCell>
                                    <TableCell>{order.items}</TableCell>
                                    <TableCell>{order.quantity}</TableCell>
                                    <TableCell><StatusChip status={order.status} /></TableCell>
                                    <TableCell>
                                        {order.status === 'Created' && (
                                            <Box sx={{ display: 'flex', gap: 1 }}>
                                                <Button size="small" variant="outlined" color="success"
                                                    onClick={() => handleAction(order, 'Processing')}>Accept</Button>
                                                <Button size="small" variant="outlined" color="warning"
                                                    onClick={() => handleAction(order, 'Waitlisted')}>Waitlist</Button>
                                            </Box>
                                        )}
                                        {order.status === 'Waitlisted' && (
                                            <Button size="small" variant="outlined" color="success"
                                                onClick={() => handleAction(order, 'Processing')}>Accept</Button>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}

            {tab === 1 && (
                <Grid container spacing={2}>
                    {state.warehouses.map(wh => (
                        <Grid size={{ xs: 12, md: 4 }} key={wh.warehouseId}>
                            <Card variant="outlined">
                                <CardContent>
                                    <Typography variant="subtitle1" sx={{ fontWeight: 700 }} gutterBottom>
                                        {wh.name}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                                        {wh.location}
                                    </Typography>
                                    {wh.items.map(item => (
                                        <Box key={item.name} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.5, borderBottom: '1px solid', borderColor: 'divider' }}>
                                            <Typography variant="body2">{item.name}</Typography>
                                            <Chip label={`${item.qty} ${item.unit}`} size="small" variant="outlined" />
                                        </Box>
                                    ))}
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            )}
        </Layout>
    );
}
