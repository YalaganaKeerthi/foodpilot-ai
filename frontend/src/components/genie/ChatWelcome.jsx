import {
  Sparkles,
  Wallet,
  Leaf,
  ShieldCheck,
  Clock,
  ArrowUpRight,
} from 'lucide-react'

const starterPrompts = [
  {
    title: 'Budget meals',
    description: 'Find meals under ₹300',
    prompt: 'Find vegetarian meals under ₹300',
    icon: Wallet,
    color: 'bg-blue-100 text-blue-700',
  },
  {
    title: 'Vegetarian food',
    description: 'Explore vegetarian options',
    prompt: 'Suggest vegetarian food that matches my preferences',
    icon: Leaf,
    color: 'bg-emerald-100 text-emerald-700',
  },
  {
    title: 'Allergen-aware',
    description: 'Check food ingredients',
    prompt: 'Find meals without my specified allergens',
    icon: ShieldCheck,
    color: 'bg-orange-100 text-orange-700',
  },
  {
    title: 'Quick delivery',
    description: 'Find meals within 30 minutes',
    prompt: 'Find food with estimated delivery within 30 minutes',
    icon: Clock,
    color: 'bg-purple-100 text-purple-700',
  },
]

function ChatWelcome({ onSelectPrompt }) {
  return (
    <div className="
      flex flex-col items-center
      justify-center min-h-[420px]
      px-4 py-10
    ">

      <div className="
        w-20 h-20 rounded-3xl
        bg-brand-100 text-brand-700
        flex items-center justify-center
        mb-6
      ">
        <Sparkles size={40} />
      </div>

      <h2 className="
        text-2xl sm:text-3xl
        font-heading font-extrabold
        text-center
      ">
        What are you craving today?
      </h2>

      <p className="
        text-sm sm:text-base
        text-app-muted text-center
        max-w-lg mt-3 leading-relaxed
      ">
        Tell me what you want to eat,
        your budget and dietary preferences.
        I'll help you discover suitable meals.
      </p>

      <div className="
        grid grid-cols-1 sm:grid-cols-2
        gap-3 w-full max-w-2xl mt-8
      ">

        {starterPrompts.map((item) => {
          const Icon = item.icon

          return (
            <button
              key={item.title}
              type="button"
              onClick={() =>
                onSelectPrompt?.(item.prompt)
              }
              className="
                bg-white border border-app-border
                rounded-2xl p-4 text-left
                hover:border-emerald-300
                hover:bg-emerald-50
                hover:shadow-sm
                transition-all cursor-pointer
              "
            >

              <div className="
                flex items-center
                justify-between mb-3
              ">

                <div className={`
                  w-10 h-10 rounded-xl
                  flex items-center justify-center
                  ${item.color}
                `}>
                  <Icon size={21} />
                </div>

                <ArrowUpRight
                  size={17}
                  className="text-app-muted"
                />

              </div>

              <h3 className="
                text-sm font-heading font-bold
              ">
                {item.title}
              </h3>

              <p className="
                text-xs text-app-muted mt-2
              ">
                {item.description}
              </p>

            </button>
          )
        })}

      </div>

    </div>
  )
}

export default ChatWelcome