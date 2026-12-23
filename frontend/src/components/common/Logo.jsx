const sizes = {
  sm: {
    image: 'w-9 h-9',
    title: 'text-lg',
    subtitle: 'text-[10px]',
  },

  md: {
    image: 'w-12 h-12',
    title: 'text-xl',
    subtitle: 'text-xs',
  },

  lg: {
    image: 'w-16 h-16',
    title: 'text-3xl',
    subtitle: 'text-sm',
  },
}

function Logo({
  size = 'md',
  iconOnly = false,
  showSubtitle = true,
  className = '',
}) {
  const config = sizes[size] || sizes.md

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>

      <img
        src={`${import.meta.env.BASE_URL}logo.svg`}
        alt={iconOnly ? 'FoodPilot AI' : ''}
        className={`${config.image} shrink-0`}
      />

      {!iconOnly && (
        <div>

          <h2
            className={`
              font-heading font-extrabold
              tracking-tight text-app-text
              ${config.title}
            `}
          >
            FoodPilot <span className="text-brand-700">AI</span>
          </h2>

          {showSubtitle && (
            <p className={`text-app-muted ${config.subtitle}`}>
              Powered by Twiggy Genie
            </p>
          )}

        </div>
      )}

    </div>
  )
}

export default Logo