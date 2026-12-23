import {
  Terminal,
  Clock,
} from 'lucide-react'

import ToolExecutionCard from './ToolExecutionCard'

function ToolExecutionList({
  executions = [],
  isDemo = false,
}) {
  if (
    !Array.isArray(executions) ||
    executions.length === 0
  ) {
    return null
  }

  const completedCount = executions.filter(
    (item) => item.status === 'success'
  ).length

  const failedCount = executions.filter(
    (item) => item.status === 'error'
  ).length

  const totalDuration = executions.reduce(
    (total, item) =>
      total +
      (
        Number.isFinite(item.duration_ms)
          ? item.duration_ms
          : 0
      ),
    0
  )

  return (
    <section className="
      bg-white border border-app-border
      rounded-2xl p-4 space-y-3
    ">

      {/* Section Header */}

      <div className="
        flex items-center justify-between
        flex-wrap gap-2
      ">

        <div className="
          flex items-center gap-2
          text-brand-700
        ">

          <Terminal size={20} />

          <h3 className="
            text-sm font-heading font-bold
          ">
            MCP Tool Activity
          </h3>

        </div>

        <span className="
          text-xs text-app-muted
        ">
          {executions.length} tools
        </span>

      </div>

      {/* Demo Warning */}

      {isDemo && (

        <p className="
          text-[11px] text-amber-700
          bg-amber-50 rounded-lg p-2
        ">
          Simulated tool activity —
          no live MCP execution.
        </p>

      )}

      {/* Execution Summary */}

      <div className="
        flex flex-wrap items-center
        gap-2 text-[11px]
      ">

        <span className="
          bg-emerald-50 text-emerald-700
          px-2 py-1 rounded-full
        ">
          {completedCount} completed
        </span>

        {failedCount > 0 && (

          <span className="
            bg-red-50 text-red-700
            px-2 py-1 rounded-full
          ">
            {failedCount} failed
          </span>

        )}

      </div>

      {/* Tool Execution Cards */}

      <div className="space-y-2">

        {executions.map((execution) => (

          <ToolExecutionCard
            key={execution.id}
            execution={execution}
          />

        ))}

      </div>

      {/* Execution Duration */}

      <div className="
        flex items-center gap-2
        pt-3 border-t border-app-border
        text-xs text-app-muted
      ">

        <Clock size={15} />

        <span>
          Total tool duration: {totalDuration} ms
        </span>

      </div>

    </section>
  )
}

export default ToolExecutionList