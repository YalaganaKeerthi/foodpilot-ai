import { LoaderCircle } from 'lucide-react'

const sizes = {
  sm: 20,
  md: 32,
  lg: 48,
}

function LoadingSpinner({
  message = 'Loading...',
  size = 'md',
  fullScreen = false,
}) {
  return (
    <div
      role="status"
      className={`
        flex flex-col items-center justify-center gap-3
        ${fullScreen ? 'min-h-screen' : 'py-8'}
      `}
    >
      <LoaderCircle
        size={sizes[size] || sizes.md}
        className="text-brand-600 motion-safe:animate-spin"
        aria-hidden="true"
      />

      <p className="text-sm font-medium text-app-muted">
        {message}
      </p>
    </div>
  )
}

export default LoadingSpinner