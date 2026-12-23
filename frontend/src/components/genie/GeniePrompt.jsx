import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  Sparkles,
  ArrowUp,
  Wallet,
  Leaf,
  ShieldCheck,
  Clock,
} from 'lucide-react'

const suggestedPrompts = [
  {
    label: 'Meals under ₹300',
    prompt: 'Find me delicious meals under ₹300',
    icon: Wallet,
  },
  {
    label: 'Vegetarian food',
    prompt: 'Suggest vegetarian food near me',
    icon: Leaf,
  },
  {
    label: 'Peanut-free meals',
    prompt: 'Find meals without peanuts',
    icon: ShieldCheck,
  },
  {
    label: 'Quick delivery',
    prompt: 'Find food that can arrive within 30 minutes',
    icon: Clock,
  },
]

function GeniePrompt() {
  const [prompt, setPrompt] = useState('')
  const navigate = useNavigate()

  function handleSubmit(event) {
    event.preventDefault()

    const message = prompt.trim()

    if (!message) return

    navigate('/genie', {
      state: {
        initialPrompt: message,
      },
    })
  }

  return (
    <div className="mt-7">

      {/* Prompt Input */}

      <form onSubmit={handleSubmit}>

        <div className="
          bg-white rounded-2xl
          p-3 sm:p-4 shadow-lg
          text-slate-900
          focus-within:ring-2
          focus-within:ring-emerald-300
        ">

          <textarea
            value={prompt}
            onChange={(event) =>
              setPrompt(event.target.value)
            }
            aria-label="Ask Twiggy Genie"
            placeholder="Find me vegetarian food under ₹300..."
            rows={3}
            maxLength={500}
            onKeyDown={(event) => {
              if (
                event.key === 'Enter' &&
                !event.shiftKey &&
                !event.nativeEvent.isComposing
              ) {
                event.preventDefault()
                event.currentTarget.form?.requestSubmit()
              }
            }}
            className="
              w-full resize-none
              bg-transparent
              text-sm sm:text-base
              placeholder:text-slate-400
              outline-none p-2
            "
          />

          <div className="
            flex items-center
            justify-between gap-3
            pt-3 border-t border-slate-100
          ">

            <div className="
              flex items-center gap-2
              text-xs text-slate-500
            ">

              <Sparkles
                size={17}
                className="text-emerald-600 shrink-0"
              />

              <span className="hidden sm:inline">
                Ask anything about food
              </span>

              <span className="sm:hidden">
                {prompt.length}/500
              </span>

            </div>

            <button
              type="submit"
              disabled={!prompt.trim()}
              className="
                flex items-center justify-center
                gap-2 px-4 py-3
                rounded-xl bg-emerald-700
                text-white text-sm font-semibold
                hover:bg-emerald-800
                disabled:opacity-40
                disabled:cursor-not-allowed
                transition-colors
                shrink-0 cursor-pointer
              "
            >

              Ask Genie

              <ArrowUp size={18} />

            </button>

          </div>

        </div>

      </form>

      {/* Suggested Prompts */}

      <div className="mt-6">

        <p className="
          text-[11px] uppercase
          tracking-widest font-semibold
          text-emerald-200 mb-3
        ">
          Try asking
        </p>

        <div className="flex flex-wrap gap-2">

          {suggestedPrompts.map((item) => {
            const Icon = item.icon

            return (
              <button
                key={item.label}
                type="button"
                onClick={() =>
                  setPrompt(item.prompt)
                }
                className="
                  inline-flex items-center
                  gap-2 px-3 py-2
                  rounded-full
                  border border-white/20
                  bg-white/10 text-white
                  text-xs font-medium
                  hover:bg-white/20
                  transition-colors
                  cursor-pointer
                "
              >

                <Icon size={15} />

                {item.label}

              </button>
            )
          })}

        </div>

      </div>

    </div>
  )
}

export default GeniePrompt