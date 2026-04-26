import { useState } from 'react';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';

import Layout from '../components/Layout';
import KpiCard from '../components/KpiCard';
import DataTable from '../components/DataTable';
import { useApp } from '../context/AppContext';
import type { Order } from '../types';
import { APP_CONFIG } from '../config/app.config';
import { jsPDF } from 'jspdf';

function generateBillingPdf(orders: Order[]): void {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.setTextColor(30, 40, 80);
    doc.text(`${APP_CONFIG.name} — Billing Summary Report`, 14, 20);
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generated: ${new Date().toLocaleString('en-IN')}`, 14, 28);
    doc.line(14, 32, 196, 32);

    let y = 40;
    let grandTotal = 0;

    orders.forEach((o, i) => {
        if (y > 270) { doc.addPage(); y = 20; }
        doc.setFontSize(11); doc.setTextColor(15, 50, 150);
        doc.text(`${i + 1}. ${o.id} — ${o.clientName}`, 14, y); y += 6;
        doc.setFontSize(9); doc.setTextColor(80, 80, 80);
        doc.text(`   Destination: ${o.destination}  |  Items: ${o.items}  |  Qty: ${o.quantity} trucks`, 14, y); y += 5;
        doc.text(`   Delivered: ${o.updatedAt}`, 14, y); y += 5;
        const amt = o.billingAmount ?? 0;
        grandTotal += amt;
        doc.setTextColor(30, 120, 60);
        doc.text(`   Amount: Rs.${amt.toLocaleString('en-IN')}`, 14, y); y += 8;
        doc.setDrawColor(220, 220, 220);
        doc.line(14, y, 196, y); y += 6;
    });

    doc.setFontSize(13); doc.setTextColor(30, 40, 80);
    doc.text(`Grand Total: Rs.${grandTotal.toLocaleString('en-IN')}`, 14, y + 4);
    doc.save(`${APP_CONFIG.pdfFilenamePrefix}-billing-${Date.now()}.pdf`);
}

export default function FinancePage() {
    const { state } = useApp();
    const [viewOrder, setViewOrder] = useState<Order | null>(null);

    const delivered = state.orders.filter(o => o.status === 'Delivered');
    const totalRevenue = delivered.reduce((s, o) => s + (o.billingAmount ?? 0), 0);
    const inTransit = state.orders.filter(o => o.status === 'Dispatched').length;
    const avgPerOrder = delivered.length > 0 ? Math.round(totalRevenue / delivered.length) : 0;

    const columns = [
        { key: 'id', label: 'Order ID', render: (o: Order) => <Typography variant="caption" sx={{ fontFamily: 'monospace' }}>{o.id}</Typography> },
        { key: 'client', label: 'Client', render: (o: Order) => <Typography variant="body2" sx={{ fontWeight: 600 }}>{o.clientName}</Typography> },
        { key: 'dest', label: 'Destination', render: (o: Order) => o.destination },
        { key: 'items', label: 'Items', render: (o: Order) => <Typography variant="caption">{o.items}</Typography> },
        { key: 'qty', label: 'Qty', render: (o: Order) => o.quantity, align: 'right' as const },
        { key: 'date', label: 'Delivered', render: (o: Order) => <Typography variant="caption">{o.updatedAt}</Typography> },
        { key: 'amount', label: 'Amount', render: (o: Order) => <Typography variant="body2" sx={{ fontWeight: 700 }}>Rs.{(o.billingAmount ?? 0).toLocaleString('en-IN')}</Typography>, align: 'right' as const },
        { key: 'action', label: '', render: (o: Order) => <Button size="small" onClick={() => setViewOrder(o)}>View</Button> },
    ];

    return (
        <Layout title="Finance Dashboard">
            <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid size={{ xs: 6, md: 3 }}><KpiCard label="Delivered Orders" value={delivered.length} Icon={CheckCircleOutlineIcon} color="success.main" /></Grid>
                <Grid size={{ xs: 6, md: 3 }}><KpiCard label="Total Revenue" value={`Rs.${(totalRevenue / 1000).toFixed(0)}K`} Icon={AttachMoneyIcon} color="success.main" /></Grid>
                <Grid size={{ xs: 6, md: 3 }}><KpiCard label="Avg Per Order" value={`Rs.${avgPerOrder.toLocaleString('en-IN')}`} Icon={ReceiptLongIcon} color="primary.main" /></Grid>
                <Grid size={{ xs: 6, md: 3 }}><KpiCard label="Awaiting Billing" value={inTransit} Icon={LocalShippingIcon} color="warning.main" /></Grid>
            </Grid>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">Delivered Orders — Billing Records</Typography>
                <Button variant="outlined" startIcon={<PictureAsPdfIcon />}
                    onClick={() => generateBillingPdf(delivered)} disabled={delivered.length === 0}>
                    Export PDF
                </Button>
            </Box>

            <DataTable columns={columns} rows={delivered} rowKey={o => o.id}
                emptyMessage="No delivered orders yet." />

            {viewOrder && (
                <Dialog open onClose={() => setViewOrder(null)} maxWidth="sm" fullWidth>
                    <DialogTitle>Order Detail — {viewOrder.id}</DialogTitle>
                    <DialogContent dividers>
                        {[
                            ['Client', viewOrder.clientName],
                            ['Origin', viewOrder.originWarehouse],
                            ['Destination', viewOrder.destination],
                            ['Items', viewOrder.items],
                            ['Quantity (Trucks)', String(viewOrder.quantity)],
                            ['Created', viewOrder.createdAt],
                            ['Delivered', viewOrder.updatedAt],
                            ['Billing Amount', `Rs.${(viewOrder.billingAmount ?? 0).toLocaleString('en-IN')}`],
                        ].map(([label, value]) => (
                            <Box key={label} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.75, borderBottom: '1px solid', borderColor: 'divider' }}>
                                <Typography variant="body2" color="text.secondary">{label}</Typography>
                                <Typography variant="body2" sx={{ fontWeight: 600 }}>{value}</Typography>
                            </Box>
                        ))}
                        {viewOrder.podPhoto && (
                            <Box sx={{ mt: 2 }}>
                                <Typography variant="caption" color="text.secondary">POD Photo</Typography>
                                <Box component="img" src={viewOrder.podPhoto} alt="POD"
                                    sx={{ width: '100%', borderRadius: 1, mt: 0.5 }} />
                            </Box>
                        )}
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setViewOrder(null)}>Close</Button>
                        <Button variant="outlined" startIcon={<PictureAsPdfIcon />}
                            onClick={() => generateBillingPdf([viewOrder])}>Export This</Button>
                    </DialogActions>
                </Dialog>
            )}
        </Layout>
    );
}
