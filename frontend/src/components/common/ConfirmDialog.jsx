import { ShieldCheck, TriangleAlert } from 'lucide-react'

import Modal from './Modal'
import Button from './Button'

function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Go Back',
  variant = 'primary',
  loading = false,
  children,
}) {
  const isDanger = variant === 'danger'

  const Icon = isDanger
    ? TriangleAlert
    : ShieldCheck

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      closeDisabled={loading}
      footer={
        <div className="flex flex-wrap justify-end gap-3">

          <Button
            variant="outline"
            disabled={loading}
            onClick={onClose}
          >
            {cancelLabel}
          </Button>

          <Button
            variant={variant}
            loading={loading}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>

        </div>
      }
    >

      <div
        className={`
          w-16 h-16 rounded-2xl
          flex items-center justify-center mb-5
          ${isDanger
            ? 'bg-red-100 text-red-700'
            : 'bg-brand-100 text-brand-700'}
        `}
      >
        <Icon size={32} aria-hidden="true" />
      </div>

      <p className="text-app-muted leading-relaxed">
        {description}
      </p>

      {children && (
        <div className="mt-5">
          {children}
        </div>
      )}

    </Modal>
  )
}

export default ConfirmDialog