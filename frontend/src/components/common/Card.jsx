const variants = {
  default: 'bg-app-surface border-app-border shadow-soft',
  elevated: 'bg-app-surface border-transparent shadow-card',
  outline: 'bg-app-surface border-app-border',
  success: 'bg-brand-50 border-brand-200',
  warning: 'bg-amber-50 border-amber-200',
  danger: 'bg-red-50 border-red-200',
  info: 'bg-blue-50 border-blue-200',
}

const paddings = {
  none: 'p-0',
  sm: 'p-3',
  md: 'p-5',
  lg: 'p-8',
}

function Card({
  children,
  variant = 'default',
  padding = 'md',
  hoverable = false,
  className = '',
  ...props
}) {
  return (
    <div
      {...props}
      className={`
        rounded-2xl border
        transition-all duration-200
        ${variants[variant] || variants.default}
        ${paddings[padding] || paddings.md}
        ${hoverable
          ? 'hover:shadow-elevated hover:-translate-y-1'
          : ''}
        ${className}
      `}
    >
      {children}
    </div>
  )
}

export default Card