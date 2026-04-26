import { useState, useEffect, useRef } from 'react';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Switch from '@mui/material/Switch';
import FormControlLabel from '@mui/material/FormControlLabel';
import LinearProgress from '@mui/material/LinearProgress';
import Alert from '@mui/material/Alert';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';

import Layout from '../components/Layout';
import StatusChip from '../components/StatusChip';
import KpiCard from '../components/KpiCard';
import { useApp } from '../context/AppContext';
import { APP_CONFIG, BILLING_AMOUNT_MIN, BILLING_AMOUNT_RANGE } from '../config/app.config';

export default function DriverPage() {
    const { state, apiUploadPod, apiUpdateStatus, apiUpdateDriverLocation } = useApp();
    const [locationOn, setLocationOn] = useState(false);
    const [podPhoto, setPodPhoto] = useState<string | null>(null);
    const [podUploaded, setPodUploaded] = useState(false);
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const fileRef = useRef<HTMLInputElement>(null);

    const driverId = state.currentUser?.driverId ?? 'd1';
    const driver = state.drivers.find(d => d.id === driverId);
    const myOrders = state.orders.filter(o => o.driverId === driverId);
    const activeOrder = myOrders.find(o => o.status === 'Dispatched');

    useEffect(() => {
        if (locationOn) {
            intervalRef.current = setInterval(() => {
                const lat = APP_CONFIG.locationSeed.lat + Math.random() * APP_CONFIG.locationSeed.jitter;
                const lng = APP_CONFIG.locationSeed.lng + Math.random() * APP_CONFIG.locationSeed.jitter;
                apiUpdateDriverLocation(driverId, lat, lng).catch(console.error);
            }, APP_CONFIG.locationIntervalMs);
        } else {
            if (intervalRef.current) clearInterval(intervalRef.current);
        }
        return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
    }, [locationOn, driverId]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => setPodPhoto(reader.result as string);
        reader.readAsDataURL(file);
    };

    const handleUploadPod = () => {
        if (!activeOrder || !podPhoto) return;
        apiUploadPod(activeOrder.id, podPhoto).catch(console.error);
        setPodUploaded(true);
    };

    const handleMarkDelivered = () => {
        if (!activeOrder) return;
        const billingAmount = Math.round(Math.random() * BILLING_AMOUNT_RANGE) + BILLING_AMOUNT_MIN;
        apiUpdateStatus(activeOrder.id, 'Delivered', billingAmount).catch(console.error);
        setLocationOn(false);
        setPodPhoto(null);
        setPodUploaded(false);
    };

    return (
        <Layout title="Driver Dashboard">
            {/* Driver profile */}
            <Card variant="outlined" sx={{ mb: 3 }}>
                <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                    <LocalShippingIcon sx={{ fontSize: 48, color: 'primary.main' }} />
                    <Box>
                        <Typography variant="h6" sx={{ fontWeight: 700 }}>{driver?.name ?? 'Driver'}</Typography>
                        <Typography variant="body2" color="text.secondary">
                            {driver?.vehicleNo} &nbsp;|&nbsp; {driver?.phone}
                        </Typography>
                        <Typography variant="caption" color={driver?.available ? 'success.main' : 'text.secondary'}>
                            {driver?.available ? 'Available' : 'On Route'}
                        </Typography>
                    </Box>
                </CardContent>
            </Card>

            <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid size={{ xs: 6, md: 3 }}><KpiCard label="Total Assigned" value={myOrders.length} Icon={LocalShippingIcon} /></Grid>
                <Grid size={{ xs: 6, md: 3 }}><KpiCard label="Delivered" value={myOrders.filter(o => o.status === 'Delivered').length} Icon={CheckCircleIcon} color="success.main" /></Grid>
            </Grid>

            {activeOrder ? (
                <Card variant="outlined" sx={{ mb: 3 }}>
                    <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>Active Delivery</Typography>
                            <StatusChip status={activeOrder.status} />
                        </Box>
                        <Typography variant="body2"><strong>Order:</strong> {activeOrder.id}</Typography>
                        <Typography variant="body2"><strong>Client:</strong> {activeOrder.clientName}</Typography>
                        <Typography variant="body2"><strong>Destination:</strong> {activeOrder.destination}</Typography>
                        <Typography variant="body2" sx={{ mb: 2 }}><strong>Items:</strong> {activeOrder.items}</Typography>

                        <LinearProgress variant="determinate"
                            value={podUploaded ? 75 : locationOn ? 40 : 10}
                            sx={{ mb: 2, borderRadius: 1 }} />

                        <FormControlLabel
                            control={<Switch checked={locationOn} onChange={e => setLocationOn(e.target.checked)} />}
                            label={<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                <LocationOnIcon fontSize="small" />
                                <Typography variant="body2">Location Sharing {locationOn ? 'ON' : 'OFF'}</Typography>
                            </Box>}
                            sx={{ mb: 2 }}
                        />

                        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', mb: 2 }}>
                            <input hidden type="file" accept="image/*" ref={fileRef} onChange={handleFileChange} />
                            <Button variant="outlined" startIcon={<UploadFileIcon />} size="small"
                                onClick={() => fileRef.current?.click()}>
                                Select POD Photo
                            </Button>
                            {podPhoto && !podUploaded && (
                                <Button variant="outlined" color="success" size="small"
                                    startIcon={<CheckCircleIcon />} onClick={handleUploadPod}>
                                    Upload POD
                                </Button>
                            )}
                            {podUploaded && <Alert severity="success" sx={{ py: 0 }}>POD uploaded successfully</Alert>}
                        </Box>

                        {podPhoto && (
                            <Box sx={{ mb: 2 }}>
                                <Typography variant="caption" color="text.secondary">POD Preview</Typography>
                                <Box component="img" src={podPhoto} alt="POD preview"
                                    sx={{ width: '100%', maxHeight: 180, objectFit: 'cover', borderRadius: 1, mt: 0.5 }} />
                            </Box>
                        )}

                        <Button variant="contained" color="success" fullWidth
                            startIcon={<CheckCircleIcon />} onClick={handleMarkDelivered}>
                            Mark as Delivered
                        </Button>
                    </CardContent>
                </Card>
            ) : (
                <Alert severity="info" sx={{ mb: 3 }}>No active delivery. Awaiting dispatch assignment.</Alert>
            )}

            {myOrders.length > 0 && (
                <Card variant="outlined">
                    <CardContent>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>Delivery History</Typography>
                        {myOrders.map(o => (
                            <Box key={o.id} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 0.75, borderBottom: '1px solid', borderColor: 'divider' }}>
                                <Box>
                                    <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>{o.id}</Typography>
                                    <Typography variant="caption" color="text.secondary">{o.destination}</Typography>
                                </Box>
                                <StatusChip status={o.status} />
                            </Box>
                        ))}
                    </CardContent>
                </Card>
            )}
        </Layout>
    );
}
