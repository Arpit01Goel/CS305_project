import { useState, useMemo } from 'react';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import AddIcon from '@mui/icons-material/Add';
import CancelIcon from '@mui/icons-material/Cancel';
import EditNoteIcon from '@mui/icons-material/EditNote';
import FlagIcon from '@mui/icons-material/Flag';
import InventoryIcon from '@mui/icons-material/Inventory';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';

import Layout from '../components/Layout';
import KpiCard from '../components/KpiCard';
import DataTable from '../components/DataTable';
import StatusChip from '../components/StatusChip';
import { useApp } from '../context/AppContext';
import type { Order } from '../types';

function PriorityChip({ priority }: { priority?: string }) {
    if (!priority || priority === 'Normal') return null;
    return <Chip label={priority} size="small" color={priority === 'Express' ? 'error' : 'warning'} sx={{ ml: 1, height: 20, fontSize: '0.65rem' }} />;
}

export default function OperationsPage() {
    const { state, apiCreateOrder, apiCancelOrder, apiSetNotes, apiSetPriority } = useApp();
    const [showCreate, setShowCreate] = useState(false);
    
    // Dialog states
    const [cancelOrderId, setCancelOrderId] = useState<string | null>(null);
    const [cancelReason, setCancelReason] = useState('');
    
    const [notesOrderId, setNotesOrderId] = useState<string | null>(null);
    const [notesText, setNotesText] = useState('');
    
    const [priorityOrderId, setPriorityOrderId] = useState<string | null>(null);
    const [priorityLevel, setPriorityLevel] = useState('Normal');

    // Filter states
    const [search, setSearch] = useState('');
    
    const orders = state.orders;
    const createdCount = orders.filter(o => o.status === 'Created').length;
    const processingCount = orders.filter(o => o.status === 'Processing').length;
    const deliveredCount = orders.filter(o => o.status === 'Delivered').length;

    const filteredOrders = useMemo(() => {
        const q = search.toLowerCase();
        return orders.filter(o => 
            o.clientName.toLowerCase().includes(q) ||
            o.destination.toLowerCase().includes(q) ||
            o.status.toLowerCase().includes(q)
        );
    }, [orders, search]);

    // Create Form
    const warehouses = state.warehouses.map(w => w.name);
    const [form, setForm] = useState({ clientName: '', originWarehouse: warehouses[0] ?? '', destination: '', items: '', quantity: 1, priority: 'Normal' });
    const setF = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }));

    const handleCreate = async () => {
        if (!form.clientName || !form.destination || !form.items) return;
        await apiCreateOrder({ ...form, createdBy: state.currentUser!.name });
        setShowCreate(false);
        setForm({ clientName: '', originWarehouse: warehouses[0] ?? '', destination: '', items: '', quantity: 1, priority: 'Normal' });
    };

    const handleCancel = async () => {
        if (cancelOrderId && cancelReason) {
            await apiCancelOrder(cancelOrderId, cancelReason);
            setCancelOrderId(null);
            setCancelReason('');
        }
    };

    const handleSaveNotes = async () => {
        if (notesOrderId) {
            await apiSetNotes(notesOrderId, notesText);
            setNotesOrderId(null);
            setNotesText('');
        }
    };

    const handleSetPriority = async () => {
        if (priorityOrderId) {
            await apiSetPriority(priorityOrderId, priorityLevel);
            setPriorityOrderId(null);
        }
    };

    const columns = [
        { key: 'id', label: 'Order ID', render: (o: Order) => (
            <Box>
                <Typography variant="caption" sx={{ fontFamily: 'monospace' }}>{o.id}</Typography>
                <PriorityChip priority={o.priority} />
            </Box>
        ) },
        { key: 'client', label: 'Client / Dest', render: (o: Order) => (
            <Box>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>{o.clientName}</Typography>
                <Typography variant="caption" color="text.secondary">{o.originWarehouse} → {o.destination}</Typography>
            </Box>
        ) },
        { key: 'items', label: 'Items', render: (o: Order) => o.items },
        { key: 'status', label: 'Status', render: (o: Order) => <StatusChip status={o.status} /> },
        { key: 'notes', label: 'Notes', render: (o: Order) => (
            <Typography variant="caption" color="text.secondary" sx={{ maxWidth: 150, display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {o.notes || '-'}
            </Typography>
        ) },
        { key: 'actions', label: 'Actions', render: (o: Order) => (
            <Box sx={{ display: 'flex', gap: 0.5 }}>
                <IconButton size="small" color="primary" onClick={() => { setNotesOrderId(o.id); setNotesText(o.notes || ''); }} title="Edit Notes">
                    <EditNoteIcon fontSize="small" />
                </IconButton>
                <IconButton size="small" color="secondary" onClick={() => { setPriorityOrderId(o.id); setPriorityLevel(o.priority || 'Normal'); }} title="Set Priority">
                    <FlagIcon fontSize="small" />
                </IconButton>
                {['Created', 'Waitlisted'].includes(o.status) && (
                    <IconButton size="small" color="error" onClick={() => { setCancelOrderId(o.id); setCancelReason(''); }} title="Cancel Order">
                        <CancelIcon fontSize="small" />
                    </IconButton>
                )}
            </Box>
        ) },
    ];

    return (
        <Layout title="Operations Dashboard">
            <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid size={{ xs: 12, md: 4 }}><KpiCard label="Created (Needs Processing)" value={createdCount} Icon={InventoryIcon} /></Grid>
                <Grid size={{ xs: 12, md: 4 }}><KpiCard label="Processing" value={processingCount} Icon={HourglassEmptyIcon} color="warning.main" /></Grid>
                <Grid size={{ xs: 12, md: 4 }}><KpiCard label="Delivered" value={deliveredCount} Icon={CheckCircleOutlineIcon} color="success.main" /></Grid>
            </Grid>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 2 }}>
                <TextField size="small" placeholder="Search by client, destination, or status..." value={search} onChange={e => setSearch(e.target.value)} sx={{ width: 300 }} />
                <Button variant="contained" startIcon={<AddIcon />} onClick={() => setShowCreate(true)}>New Order</Button>
            </Box>

            <DataTable columns={columns} rows={filteredOrders} rowKey={o => o.id} emptyMessage="No orders found." />

            {/* Create Dialog */}
            <Dialog open={showCreate} onClose={() => setShowCreate(false)} fullWidth maxWidth="sm">
                <DialogTitle>Create New Order</DialogTitle>
                <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '16px !important' }}>
                    <TextField label="Client Name" size="small" required value={form.clientName} onChange={e => setF('clientName', e.target.value)} placeholder="Sharma Constructions" />
                    <FormControl size="small">
                        <InputLabel>Origin Warehouse</InputLabel>
                        <Select label="Origin Warehouse" value={form.originWarehouse} onChange={e => setF('originWarehouse', e.target.value)}>
                            {warehouses.map(w => <MenuItem key={w} value={w}>{w}</MenuItem>)}
                        </Select>
                    </FormControl>
                    <TextField label="Destination" size="small" required value={form.destination} onChange={e => setF('destination', e.target.value)} placeholder="Ludhiana" />
                    <TextField label="Items" size="small" required value={form.items} onChange={e => setF('items', e.target.value)} placeholder="Steel rods" />
                    <FormControl size="small">
                        <InputLabel>Priority</InputLabel>
                        <Select label="Priority" value={form.priority} onChange={e => setF('priority', e.target.value)}>
                            <MenuItem value="Normal">Normal</MenuItem>
                            <MenuItem value="Urgent">Urgent</MenuItem>
                            <MenuItem value="Express">Express</MenuItem>
                        </Select>
                    </FormControl>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setShowCreate(false)}>Cancel</Button>
                    <Button variant="contained" onClick={handleCreate} disabled={!form.clientName || !form.destination || !form.items}>Create</Button>
                </DialogActions>
            </Dialog>

            {/* Cancel Dialog */}
            <Dialog open={!!cancelOrderId} onClose={() => setCancelOrderId(null)} fullWidth maxWidth="sm">
                <DialogTitle>Cancel Order</DialogTitle>
                <DialogContent sx={{ pt: '16px !important' }}>
                    <TextField autoFocus label="Reason for cancellation" fullWidth size="small" required value={cancelReason} onChange={e => setCancelReason(e.target.value)} />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setCancelOrderId(null)}>Close</Button>
                    <Button variant="contained" color="error" onClick={handleCancel} disabled={!cancelReason}>Confirm Cancel</Button>
                </DialogActions>
            </Dialog>

            {/* Notes Dialog */}
            <Dialog open={!!notesOrderId} onClose={() => setNotesOrderId(null)} fullWidth maxWidth="sm">
                <DialogTitle>Order Notes</DialogTitle>
                <DialogContent sx={{ pt: '16px !important' }}>
                    <TextField autoFocus multiline rows={3} fullWidth size="small" placeholder="Enter notes..." value={notesText} onChange={e => setNotesText(e.target.value)} />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setNotesOrderId(null)}>Cancel</Button>
                    <Button variant="contained" onClick={handleSaveNotes}>Save</Button>
                </DialogActions>
            </Dialog>

            {/* Priority Dialog */}
            <Dialog open={!!priorityOrderId} onClose={() => setPriorityOrderId(null)} fullWidth maxWidth="sm">
                <DialogTitle>Set Priority</DialogTitle>
                <DialogContent sx={{ pt: '16px !important' }}>
                    <FormControl fullWidth size="small">
                        <InputLabel>Priority</InputLabel>
                        <Select label="Priority" value={priorityLevel} onChange={e => setPriorityLevel(e.target.value)}>
                            <MenuItem value="Normal">Normal</MenuItem>
                            <MenuItem value="Urgent">Urgent</MenuItem>
                            <MenuItem value="Express">Express</MenuItem>
                        </Select>
                    </FormControl>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setPriorityOrderId(null)}>Cancel</Button>
                    <Button variant="contained" onClick={handleSetPriority}>Save</Button>
                </DialogActions>
            </Dialog>
        </Layout>
    );
}
