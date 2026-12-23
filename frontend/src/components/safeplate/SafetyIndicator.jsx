import {
  ShieldCheck,
  ShieldX,
  ShieldAlert,
} from 'lucide-react'

function SafetyIndicator({ safety }) {
  const isAllowed = safety?.allowed === true
  const isBlocked = safety?.allowed === false

  const reasons = Array.isArray(safety?.reasons)
    ? safety.reasons.filter(
        (reason) => typeof reason === 'string'
      )
    : []

  let Icon = ShieldAlert

  let title = 'Safety not verified'

  let description =
    'Personalized safety validation is unavailable.'

  let color =
    'bg-amber-50 border-amber-200 text-amber-800'

  if (isAllowed) {
    Icon = ShieldCheck

    title = 'Passed profile checks'

    description =
      'No conflicts detected in available menu data.'

    color =
      'bg-emerald-50 border-emerald-200 text-emerald-800'
  }

  if (isBlocked) {
    Icon = ShieldX

    title = 'Safety conflict detected'

    description =
      'This item conflicts with your safety requirements.'

    color =
      'bg-red-50 border-red-200 text-red-800'
  }

  return (
    <div className={`
      rounded-xl border p-3
      flex items-start gap-2.5
      ${color}
    `}>

      <Icon
        size={21}
        className="shrink-0 mt-0.5"
      />

      <div className="min-w-0 flex-1">

        <p className="
          text-xs font-bold
        ">
          {title}
        </p>

        <p className="
          text-[11px] leading-relaxed mt-1
        ">
          {description}
        </p>

        {reasons.length > 0 && (

          <ul className="
            list-disc pl-4 mt-2
            space-y-1 text-xs
          ">

            {reasons.map((reason, index) => (

              <li key={`${reason}-${index}`}>
                {reason}
              </li>

            ))}

          </ul>

        )}

      </div>

    </div>
  )
}

export default SafetyIndicator