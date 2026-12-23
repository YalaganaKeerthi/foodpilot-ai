import { useState } from 'react'

import {
  CheckCircle2,
  XCircle,
  LoaderCircle,
  Clock,
  ChevronDown,
  ChevronUp,
  Terminal,
} from 'lucide-react'

const statusConfig = {
  success: {
    label: 'Completed',
    icon: CheckCircle2,
    color: 'text-emerald-700',
    background: 'bg-emerald-50',
  },

  running: {
    label: 'Running',
    icon: LoaderCircle,
    color: 'text-blue-700',
    background: 'bg-blue-50',
  },

  error: {
    label: 'Failed',
    icon: XCircle,
    color: 'text-red-700',
    background: 'bg-red-50',
  },

  pending: {
    label: 'Pending',
    icon: Clock,
    color: 'text-slate-600',
    background: 'bg-slate-100',
  },
}

function ToolExecutionCard({ execution }) {
  const [expanded, setExpanded] = useState(false)

  const status =
    statusConfig[execution.status] ||
    statusConfig.pending

  const StatusIcon = status.icon

  return (
    <article className="
      bg-white border border-app-border
      rounded-xl overflow-hidden
    ">

      {/* Tool Header */}

      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
        className="
          w-full flex items-center gap-3
          p-3 text-left
          hover:bg-slate-50
          transition-colors cursor-pointer
        "
      >

        <div className={`
          w-9 h-9 rounded-lg shrink-0
          flex items-center justify-center
          ${status.background}
          ${status.color}
        `}>

          <StatusIcon
            size={19}
            className={
              execution.status === 'running'
                ? 'animate-spin'
                : ''
            }
          />

        </div>

        <div className="flex-1 min-w-0">

          <p className="
            text-xs sm:text-sm
            font-mono font-semibold
            text-app-text wrap-break-word
          ">
            {execution.name}
          </p>

          <p className="
            text-[11px] text-app-muted
            mt-1
          ">
            {execution.description ||
              status.label}
          </p>

        </div>

        <div className="
          flex flex-col items-end
          gap-1 shrink-0
        ">

          <span className={`
            text-[10px] font-semibold
            ${status.color}
          `}>
            {status.label}
          </span>

          {Number.isFinite(
            execution.duration_ms
          ) && (

            <span className="
              text-[10px] text-app-muted
            ">
              {execution.duration_ms} ms
            </span>

          )}

        </div>

        {expanded ? (
          <ChevronUp
            size={16}
            className="text-app-muted shrink-0"
          />
        ) : (
          <ChevronDown
            size={16}
            className="text-app-muted shrink-0"
          />
        )}

      </button>

      {/* Expanded Tool Details */}

      {expanded && (

        <div className="
          border-t border-app-border
          bg-slate-50 p-3 space-y-3
        ">

          {execution.arguments != null && (

            <div>

              <p className="
                text-xs font-semibold
                text-app-muted mb-2
              ">
                Tool Arguments
              </p>

              <pre className="
                bg-slate-900 text-emerald-300
                rounded-lg p-3 text-xs
                overflow-x-auto
                whitespace-pre-wrap
                wrap-break-word
                max-h-60 overflow-y-auto
              ">
                {JSON.stringify(
                  execution.arguments,
                  null,
                  2
                )}
              </pre>

            </div>

          )}

          {execution.result != null && (

            <div>

              <div className="
                flex items-center gap-2
                mb-2 text-app-muted
              ">

                <Terminal size={15} />

                <p className="
                  text-xs font-semibold
                ">
                  Tool Response
                </p>

              </div>

              <pre className="
                bg-slate-900 text-emerald-300
                rounded-lg p-3 text-xs
                overflow-x-auto
                whitespace-pre-wrap
                wrap-break-word
                max-h-60 overflow-y-auto
              ">
                {JSON.stringify(
                  execution.result,
                  null,
                  2
                )}
              </pre>

            </div>

          )}

          {execution.error && (

            <div className="
              bg-red-50 border border-red-200
              rounded-lg p-3
              text-xs text-red-700
            ">
              {execution.error}
            </div>

          )}

          {execution.arguments == null &&
            execution.result == null &&
            !execution.error && (

              <p className="
                text-xs text-app-muted
              ">
                No execution details available.
              </p>

            )}

        </div>

      )}

    </article>
  )
}

export default ToolExecutionCard