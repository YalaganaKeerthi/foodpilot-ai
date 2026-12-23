import { LoaderCircle } from 'lucide-react'

const variants = {
  primary:
    'bg-brand-700 text-white hover:bg-brand-800',

  secondary:
    'bg-brand-100 text-brand-800 hover:bg-brand-200',

  outline:
    'border border-app-border bg-white text-app-text hover:bg-slate-50',

  danger:
    'bg-red-600 text-white hover:bg-red-700',

  ghost:
    'bg-transparent text-app-muted hover:bg-slate-100',

  success:
    'bg-green-700 text-white hover:bg-green-800',
}

const sizes = {
  sm: 'px-3 py-2 text-sm',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-6 py-3.5 text-base',
}

function Button({
  children,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  loading = false,
  disabled = false,
  fullWidth = false,
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading}
      className={`
        inline-flex items-center justify-center gap-2
        rounded-xl font-semibold
        transition-colors duration-200
        disabled:opacity-50
        disabled:cursor-not-allowed
        ${variants[variant] || variants.primary}
        ${sizes[size] || sizes.md}
        ${fullWidth ? 'w-full' : ''}
        ${className}
      `}
    >
      {loading ? (
        <LoaderCircle size={18} className="animate-spin" />
      ) : Icon ? (
        <Icon size={18} aria-hidden="true" />
      ) : null}

      {loading ? 'Please wait...' : children}
    </button>
  )
}

export default Button