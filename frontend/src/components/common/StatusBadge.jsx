import Badge from './Badge'

const statusConfig = {
  PLACED: {
    label: 'Order Placed',
    variant: 'success',
  },

  CONFIRMED: {
    label: 'Confirmed',
    variant: 'success',
  },

  PREPARING: {
    label: 'Preparing',
    variant: 'warning',
  },

  OUT_FOR_DELIVERY: {
    label: 'Out for Delivery',
    variant: 'info',
  },

  DELIVERED: {
    label: 'Delivered',
    variant: 'success',
  },

  CANCELLED: {
    label: 'Cancelled',
    variant: 'danger',
  },

  PENDING: {
    label: 'Pending',
    variant: 'warning',
  },

  SUCCESS: {
    label: 'Success',
    variant: 'success',
  },

  FAILED: {
    label: 'Failed',
    variant: 'danger',
  },

  CONNECTED: {
    label: 'Connected',
    variant: 'success',
  },

  DISCONNECTED: {
    label: 'Disconnected',
    variant: 'danger',
  },

  RUNNING: {
    label: 'Running',
    variant: 'info',
  },
}

function StatusBadge({ status, size = 'md' }) {
  const normalizedStatus = String(status || '').toUpperCase()

  const config = statusConfig[normalizedStatus] || {
    label: normalizedStatus
      ? normalizedStatus.replaceAll('_', ' ')
      : 'Unknown',
    variant: 'default',
  }

  return (
    <Badge
      variant={config.variant}
      size={size}
      dot
    >
      {config.label}
    </Badge>
  )
}

export default StatusBadge