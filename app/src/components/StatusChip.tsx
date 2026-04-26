import Chip from '@mui/material/Chip';
import type { OrderStatus } from '../types';

const STATUS_COLOR: Record<OrderStatus, 'default' | 'info' | 'warning' | 'primary' | 'success'> = {
    Created: 'default',
    Waitlisted: 'warning',
    Processing: 'info',
    Dispatched: 'primary',
    Delivered: 'success',
};

interface StatusChipProps {
    status: OrderStatus;
}

/**
 * StatusChip — Single Responsibility: renders an order status as a MUI Chip.
 * No hardcoded colors; all values from STATUS_COLOR map.
 */
export default function StatusChip({ status }: StatusChipProps) {
    return (
        <Chip
            label={status}
            color={STATUS_COLOR[status]}
            size="small"
            variant="outlined"
        />
    );
}
