import { useNavigate } from 'react-router-dom'

import {
  Wallet,
  Leaf,
  Flame,
  Clock,
  Sparkles,
  ArrowRight,
} from 'lucide-react'

const suggestions = [
  {
    title: 'Budget-friendly meals',
    description: 'Find meals under ₹200',
    prompt: 'Find me delicious meals under ₹200',
    icon: Wallet,
    color: 'bg-blue-100 text-blue-700',
  },
  {
    title: 'Vegetarian specials',
    description: 'Explore vegetarian options',
    prompt: 'Suggest vegetarian meals that match my preferences',
    icon: Leaf,
    color: 'bg-emerald-100 text-emerald-700',
  },
  {
    title: 'High-protein meals',
    description: 'Discover protein-rich food',
    prompt: 'Find high-protein meals within my budget and dietary preferences',
    icon: Flame,
    color: 'bg-orange-100 text-orange-700',
  },
  {
    title: 'Quick bites',
    description: 'Find meals within 30 minutes',
    prompt: 'Find meals with an estimated delivery time within 30 minutes',
    icon: Clock,
    color: 'bg-purple-100 text-purple-700',
  },
]

function SuggestedPrompts() {
  const navigate = useNavigate()

  function askGenie(prompt) {
    navigate('/genie', {
      state: {
        initialPrompt: prompt,
      },
    })
  }

  return (
    <section>

      <div className="
        flex items-center gap-2
      ">

        <Sparkles
          size={24}
          className="text-brand-700"
        />

        <h2 className="
          text-xl sm:text-2xl
          font-heading font-bold
        ">
          Need some inspiration?
        </h2>

      </div>

      <p className="
        text-sm text-app-muted mt-2 mb-5
      ">
        Let Twiggy Genie help you decide.
      </p>

      <div className="
        grid grid-cols-1 sm:grid-cols-2
        xl:grid-cols-4 gap-4
      ">

        {suggestions.map((item) => {
          const Icon = item.icon

          return (
            <button
              key={item.title}
              type="button"
              onClick={() => askGenie(item.prompt)}
              className="
                flex flex-col
                bg-white rounded-2xl
                border border-app-border
                p-5 text-left
                hover:border-emerald-300
                hover:shadow-md
                transition-all cursor-pointer
                focus-visible:outline-2
                focus-visible:outline-emerald-600
              "
            >

              <div className={`
                w-12 h-12 rounded-xl
                flex items-center justify-center
                mb-4 ${item.color}
              `}>
                <Icon size={24} />
              </div>

              <h3 className="
                font-heading font-bold text-sm
              ">
                {item.title}
              </h3>

              <p className="
                text-xs text-app-muted
                mt-2 leading-relaxed
                flex-1
              ">
                {item.description}
              </p>

              <div className="
                flex items-center
                justify-between
                w-full mt-5 pt-4
                border-t border-app-border
                text-brand-700
              ">

                <span className="
                  flex items-center gap-2
                  text-xs font-semibold
                ">
                  <Sparkles size={15} />
                  Ask Genie
                </span>

                <ArrowRight size={16} />

              </div>

            </button>
          )
        })}

      </div>

    </section>
  )
}

export default SuggestedPrompts