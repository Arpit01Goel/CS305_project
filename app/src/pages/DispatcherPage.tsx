import { useState } from 'react';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import TableContainer from '@mui/material/TableContainer';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import PeopleIcon from '@mui/icons-material/People';

import Layout from '../components/Layout';
import KpiCard from '../components/KpiCard';
import StatusChip from '../components/StatusChip';
import { useApp } from '../context/AppContext';
import type { Order } from '../types';

function AssignModal({ orderId, onClose }: { orderId: string; onClose: () => void }) {
    const { state, apiAssignDriver } = useApp();
    const [selected, setSelected] = useState('');
    const available = state.drivers.filter(d => d.available);

    const handleAssign = () => {
        if (!selected) return;
        apiAssignDriver(orderId, selected).catch(console.error);
        onClose();
    };

    return (
        <Dialog open onClose={onClose} fullWidth maxWidth="xs">
            <DialogTitle>Assign Driver to {orderId}</DialogTitle>
            <DialogContent sx={{ pt: '16px !important' }}>
                <FormControl fullWidth size="small">
                    <InputLabel>Available Driver</InputLabel>
                    <Select label="Available Driver" value={selected} onChange={e => setSelected(e.target.value)}>
                        {available.map(d => (
                            <MenuItem key={d.id} value={d.id}>
                                {d.name} — {d.vehicleNo}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancel</Button>
                <Button variant="contained" disabled={!selected} onClick={handleAssign}>Assign</Button>
            </DialogActions>
        </Dialog>
    );
}

export default function DispatcherPage() {
    const { state } = useApp();
    const [assignOrderId, setAssignOrderId] = useState<string | null>(null);

    const processing = state.orders.filter(o => o.status === 'Processing').length;
    const inTransit = state.orders.filter(o => o.status === 'Dispatched').length;
    const available = state.drivers.filter(d => d.available).length;
    const readyOrders = state.orders.filter(o => o.status === 'Processing');

    return (
        <Layout title="Dispatcher Dashboard">
            {assignOrderId && <AssignModal orderId={assignOrderId} onClose={() => setAssignOrderId(null)} />}

            <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid size={{ xs: 6, md: 4 }}><KpiCard label="Ready to Dispatch" value={processing} Icon={AssignmentIndIcon} /></Grid>
                <Grid size={{ xs: 6, md: 4 }}><KpiCard label="In Transit" value={inTransit} Icon={LocalShippingIcon} color="primary.main" /></Grid>
                <Grid size={{ xs: 6, md: 4 }}><KpiCard label="Available Drivers" value={available} Icon={PeopleIcon} color="success.main" /></Grid>
            </Grid>

            <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 7 }}>
                    <Typography variant="h6" sx={{ mb: 1 }}>Orders Ready for Dispatch</Typography>
                    <TableContainer component={Paper} variant="outlined">
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    {['Order ID', 'Client', 'Destination', 'Items', 'Action'].map(h => (
                                        <TableCell key={h} sx={{ fontWeight: 700 }}>{h}</TableCell>
                                    ))}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {readyOrders.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} align="center">
                                            <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                                                No orders ready for dispatch.
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                ) : readyOrders.map((order: Order) => (
                                    <TableRow key={order.id} hover>
                                        <TableCell><Typography variant="caption" sx={{ fontFamily: 'monospace' }}>{order.id}</Typography></TableCell>
                                        <TableCell><Typography variant="body2" sx={{ fontWeight: 600 }}>{order.clientName}</Typography></TableCell>
                                        <TableCell>{order.destination}</TableCell>
                                        <TableCell><Typography variant="caption">{order.items}</Typography></TableCell>
                                        <TableCell>
                                            <Button size="small" variant="outlined" onClick={() => setAssignOrderId(order.id)}>
                                                Assign Driver
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Grid>

                <Grid size={{ xs: 12, md: 5 }}>
                    <Typography variant="h6" sx={{ mb: 1 }}>Driver Directory</Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                        {state.drivers.map(driver => (
                            <Card key={driver.id} variant="outlined">
                                <CardContent sx={{ p: '12px !important', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <Box>
                                        <Typography variant="body2" sx={{ fontWeight: 600 }}>{driver.name}</Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            {driver.vehicleNo} &nbsp;|&nbsp; {driver.phone}
                                        </Typography>
                                    </Box>
                                    <Chip label={driver.available ? 'Available' : 'On Route'}
                                        color={driver.available ? 'success' : 'default'} size="small" />
                                </CardContent>
                            </Card>
                        ))}
                    </Box>
                </Grid>
            </Grid>

            <Box sx={{ mt: 3 }}>
                <Typography variant="h6" sx={{ mb: 1 }}>Active Dispatches</Typography>
                <TableContainer component={Paper} variant="outlined">
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                {['Order ID', 'Client', 'Driver', 'Destination', 'Status'].map(h => (
                                    <TableCell key={h} sx={{ fontWeight: 700 }}>{h}</TableCell>
                                ))}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {state.orders.filter(o => o.status === 'Dispatched').map(order => {
                                const driver = state.drivers.find(d => d.id === order.driverId);
                                return (
                                    <TableRow key={order.id} hover>
                                        <TableCell><Typography variant="caption" sx={{ fontFamily: 'monospace' }}>{order.id}</Typography></TableCell>
                                        <TableCell>{order.clientName}</TableCell>
                                        <TableCell>{driver?.name ?? '—'}</TableCell>
                                        <TableCell>{order.destination}</TableCell>
                                        <TableCell><StatusChip status={order.status} /></TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Box>
        </Layout>
    );
}
