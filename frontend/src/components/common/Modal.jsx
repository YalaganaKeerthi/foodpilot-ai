import { useEffect, useId, useRef } from 'react'
import { X } from 'lucide-react'

function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  closeDisabled = false,
}) {
  const dialogRef = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current

    if (open && !dialog.open) {
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()

        if (!closeDisabled) {
          onClose()
        }
      }}
      className="
        fixed inset-0 m-auto
        w-[calc(100%-2rem)] max-w-lg
        max-h-[90vh] overflow-y-auto
        rounded-3xl bg-white
        text-app-text shadow-elevated
        backdrop:bg-slate-900/50
        backdrop:backdrop-blur-sm
        p-0
      "
    >
      <div className="flex items-center justify-between p-6 border-b border-app-border">

        <h2 id={titleId} className="text-xl font-heading font-bold">
          {title}
        </h2>

        <button
          type="button"
          onClick={onClose}
          disabled={closeDisabled}
          aria-label="Close dialog"
          className="p-2 rounded-lg hover:bg-slate-100 disabled:opacity-50"
        >
          <X size={22} />
        </button>

      </div>

      <div className="p-6">
        {children}
      </div>

      {footer && (
        <div className="p-6 border-t border-app-border">
          {footer}
        </div>
      )}

    </dialog>
  )
}

export default Modal