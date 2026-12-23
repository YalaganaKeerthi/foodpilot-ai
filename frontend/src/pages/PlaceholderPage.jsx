import Card from '../components/common/Card'

function PlaceholderPage({
  title,
  icon: Icon,
  description,
}) {
  return (
    <div>

      <h1 className="text-3xl font-heading font-bold">
        {title}
      </h1>

      <p className="text-app-muted mt-2">
        {description}
      </p>

      <Card className="mt-8">

        <div className="
          flex flex-col items-center
          text-center py-16 px-4
        ">

          <div className="
            w-20 h-20 rounded-3xl
            bg-brand-100 text-brand-700
            flex items-center justify-center
            mb-6
          ">

            {Icon && <Icon size={36} />}

          </div>

          <h2 className="
            text-2xl font-heading font-bold
          ">
            {title}
          </h2>

          <p className="text-app-muted mt-3">
            Welcome to the {title} workspace.
          </p>

          <p className="
            text-sm text-app-muted mt-2
          ">
            This module will be developed
            in the upcoming phases.
          </p>

        </div>

      </Card>

    </div>
  )
}

export default PlaceholderPage