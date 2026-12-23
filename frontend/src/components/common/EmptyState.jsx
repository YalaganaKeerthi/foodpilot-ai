import { Inbox } from 'lucide-react'
import Button from './Button'

function EmptyState({
  icon: Icon = Inbox,
  title = 'Nothing here yet',
  description = 'There is no information to display.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center px-6 py-10">

      <div className="w-20 h-20 rounded-3xl bg-brand-50 flex items-center justify-center mb-5">

        <Icon
          size={36}
          className="text-brand-600"
          aria-hidden="true"
        />

      </div>

      <h3 className="font-heading text-xl font-bold text-app-text">
        {title}
      </h3>

      <p className="text-app-muted text-sm mt-3 max-w-sm leading-relaxed">
        {description}
      </p>

      {actionLabel && onAction && (
        <Button
          onClick={onAction}
          className="mt-6"
        >
          {actionLabel}
        </Button>
      )}

    </div>
  )
}

export default EmptyState