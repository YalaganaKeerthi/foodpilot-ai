import {
  ShieldCheck,
  ShieldX,
  ShieldAlert,
} from 'lucide-react'

function SafetySummary({ dishes = [] }) {
  const allowed = dishes.filter(
    (dish) => dish.safety?.allowed === true
  ).length

  const blocked = dishes.filter(
    (dish) => dish.safety?.allowed === false
  ).length

  const unverified =
    dishes.length - allowed - blocked

  const results = [
    {
      label: 'Passed',
      count: allowed,
      icon: ShieldCheck,
      color: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Conflicts',
      count: blocked,
      icon: ShieldX,
      color: 'bg-red-50 text-red-700',
    },
    {
      label: 'Unverified',
      count: unverified,
      icon: ShieldAlert,
      color: 'bg-amber-50 text-amber-700',
    },
  ]

  return (
    <div className="
      bg-white border border-app-border
      rounded-2xl p-4 space-y-3
    ">

      <div className="
        flex items-center gap-2
        text-brand-700
      ">

        <ShieldCheck size={20} />

        <h3 className="
          text-sm font-heading font-bold
        ">
          SafePlate Analysis
        </h3>

      </div>

      <div className="
        grid grid-cols-3 gap-2
      ">

        {results.map((item) => {
          const Icon = item.icon

          return (
            <div
              key={item.label}
              className={`
                rounded-xl p-3
                flex flex-col items-center
                gap-2 text-center
                ${item.color}
              `}
            >

              <Icon size={20} />

              <span className="
                text-xl font-heading font-bold
              ">
                {item.count}
              </span>

              <span className="
                text-[10px] font-semibold
              ">
                {item.label}
              </span>

            </div>
          )
        })}

      </div>

      <p className="
        text-[11px] text-app-muted
        leading-relaxed
      ">
        Results reflect available menu information
        and personalized safety checks. Always
        verify ingredients before ordering.
      </p>

    </div>
  )
}

export default SafetySummary