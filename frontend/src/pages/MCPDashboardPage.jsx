
import { useState, useEffect, useRef } from 'react'

import {
  Server,
  Terminal,
  Activity,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock,
  Play,
  Code2,
  ShieldCheck,
  LockKeyhole,
  LoaderCircle,
  Copy,
  Plug,
  Wrench,
  AlertCircle,
} from 'lucide-react'

import { API_BASE_URL } from '../services/api'

import {
  listMCPTools,
} from '../services/mcpService'

import {
  executeGenieTool,
} from '../services/genieService'

import ToolExecutionList from
  '../components/mcp/ToolExecutionList'


const READ_ONLY_TOOLS = new Set([
  'get_user_profile',
  'search_restaurants',
  'get_menu',
  'search_food',
  'view_cart',
  'track_order',
])


const TOOL_EXAMPLES = {
  get_user_profile: {},

  search_restaurants: {
    min_rating: 4,
    limit: 5,
  },

  get_menu: {
    restaurant_id: '',
    safe_only: true,
  },

  search_food: {
    max_price: 300,
    max_eta: 30,
    limit: 5,
  },

  view_cart: {},

  track_order: {
    order_id: '',
  },
}


const TOOL_CATEGORIES = {
  get_user_profile: 'Profile',
  search_restaurants: 'Discovery',
  get_menu: 'Discovery',
  search_food: 'Discovery',
  add_to_cart: 'Cart',
  view_cart: 'Cart',
  preview_order: 'Checkout',
  place_order: 'Checkout',
  track_order: 'Orders',
  cancel_order: 'Orders',
}


function MCPDashboardPage() {
  const [tools, setTools] = useState([])

  const [connectionStatus, setConnectionStatus] =
    useState('connecting')

  const [discoveryTime, setDiscoveryTime] =
    useState(null)

  const [selectedTool, setSelectedTool] =
    useState('')

  const [argumentsText, setArgumentsText] =
    useState('{}')

  const [executions, setExecutions] =
    useState([])

  const [loading, setLoading] = useState(true)
  const [executing, setExecuting] = useState(false)

  const [error, setError] = useState('')
  const [copyMessage, setCopyMessage] = useState('')

  const executionLock = useRef(false)
  const discoveryLock = useRef(false)


  const endpoint =
    `${API_BASE_URL.replace(/\/+$/, '')}/mcp`


  // Discover actual MCP tools on page load.

  useEffect(() => {
    let active = true

    async function discoverTools() {
      const startedAt = performance.now()

      try {
        const result = await listMCPTools()

        if (!Array.isArray(result)) {
          throw new Error('Invalid tool discovery response')
        }

        if (active) {
          setTools(result)

          setConnectionStatus('connected')

          setDiscoveryTime(
            Math.round(performance.now() - startedAt)
          )
        }

      } catch {
        if (active) {
          setConnectionStatus('disconnected')

          setError(
            'Unable to connect to the MCP server.'
          )
        }

      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    discoverTools()

    return () => {
      active = false
    }
  }, [])


  // Refresh MCP tool discovery.

  async function handleRefresh() {
    if (
      discoveryLock.current ||
      executionLock.current
    ) return

    discoveryLock.current = true

    setLoading(true)
    setConnectionStatus('connecting')
    setError('')
    setDiscoveryTime(null)

    const startedAt = performance.now()

    try {
      const result = await listMCPTools()

      if (!Array.isArray(result)) {
        throw new Error('Invalid tool discovery response')
      }

      setTools(result)

      setConnectionStatus('connected')

      setDiscoveryTime(
        Math.round(performance.now() - startedAt)
      )

      if (
        selectedTool &&
        !result.some(tool => tool.name === selectedTool)
      ) {
        setSelectedTool('')
        setArgumentsText('{}')
      }

    } catch {
      setTools([])
      setConnectionStatus('disconnected')

      setError(
        'MCP connection failed. Verify that the backend server is running.'
      )

    } finally {
      discoveryLock.current = false
      setLoading(false)
    }
  }


  // Select a discovered tool.

  function handleSelectTool(toolName) {
    if (executing || loading) return

    setSelectedTool(toolName)

    setArgumentsText(
      JSON.stringify(
        TOOL_EXAMPLES[toolName] || {},
        null,
        2
      )
    )

    setError('')
  }


  // Execute only read-only tools in the playground.

  async function handleExecute(event) {
    event.preventDefault()

    if (
      executionLock.current ||
      discoveryLock.current ||
      connectionStatus !== 'connected'
    ) return

    setError('')

    if (!READ_ONLY_TOOLS.has(selectedTool)) {
      setError(
        'This tool must be executed through its protected application workflow.'
      )

      return
    }

    if (!tools.some(tool => tool.name === selectedTool)) {
      setError('Selected tool is not available.')
      return
    }

    let args

    try {
      args = JSON.parse(argumentsText)

      if (
        args === null ||
        typeof args !== 'object' ||
        Array.isArray(args)
      ) {
        throw new Error('Arguments must be an object')
      }

    } catch {
      setError(
        'Please enter a valid JSON object for tool arguments.'
      )

      return
    }

    executionLock.current = true
    setExecuting(true)

    try {
      const execution = await executeGenieTool(
        selectedTool,
        args
      )

      setExecutions(previous =>
        [execution, ...previous].slice(0, 50)
      )

    } catch {
      setError('Unable to execute the selected MCP tool.')

    } finally {
      executionLock.current = false
      setExecuting(false)
    }
  }


  // Copy endpoint without exposing authentication tokens.

  async function handleCopyEndpoint() {
    try {
      await navigator.clipboard.writeText(endpoint)

      setCopyMessage('Endpoint copied')

    } catch {
      setCopyMessage(
        'Unable to copy automatically. Select the endpoint manually.'
      )
    }
  }


  const currentTool = tools.find(
    tool => tool.name === selectedTool
  )


  const successfulExecutions = executions.filter(
    execution => execution.status === 'success'
  ).length

  const failedExecutions = executions.filter(
    execution => execution.status === 'error'
  ).length


  const averageDuration = executions.length
    ? Math.round(
        executions.reduce(
          (total, execution) =>
            total + Number(execution.duration_ms || 0),
          0
        ) / executions.length
      )
    : null


  const isReadOnly =
    READ_ONLY_TOOLS.has(selectedTool)


  return (
    <div className="space-y-6">

      {/* Page Header */}

      <div className="
        flex flex-wrap items-center
        justify-between gap-4
      ">

        <div>

          <h1 className="
            text-2xl sm:text-3xl
            font-heading font-bold text-app-text
          ">
            MCP Dashboard
          </h1>

          <p className="text-sm text-app-muted mt-1">
            Discover, inspect and execute Model Context
            Protocol tools.
          </p>

        </div>


        <button
          type="button"
          disabled={loading || executing}
          onClick={handleRefresh}
          className="
            bg-white border border-app-border
            rounded-xl px-4 py-3
            text-sm font-semibold
            flex items-center gap-2
            disabled:opacity-50
          "
        >
          <RefreshCw
            size={18}
            className={loading ? 'animate-spin' : ''}
          />

          Refresh Connection
        </button>

      </div>


      {/* MCP Server Information */}

      <section className="
        bg-slate-900 text-white
        rounded-2xl p-5 sm:p-6 space-y-5
      ">

        <div className="
          flex flex-wrap items-center
          justify-between gap-3
        ">

          <div className="flex items-center gap-3">

            <div className="
              bg-white/10 rounded-xl p-3
            ">
              <Server size={28} />
            </div>

            <div>

              <h2 className="font-heading font-bold text-xl">
                FoodPilot AI MCP Server
              </h2>

              <p className="text-xs text-slate-400 mt-1">
                Model Context Protocol
              </p>

            </div>

          </div>


          <span className={`
            rounded-full px-3 py-1.5
            text-xs font-semibold
            flex items-center gap-2
            ${connectionStatus === 'connected'
              ? 'bg-emerald-500/20 text-emerald-300'
              : connectionStatus === 'connecting'
                ? 'bg-amber-500/20 text-amber-300'
                : 'bg-red-500/20 text-red-300'}
          `}>

            {connectionStatus === 'connected' ? (
              <CheckCircle2 size={16} />
            ) : connectionStatus === 'connecting' ? (
              <LoaderCircle
                size={16}
                className="animate-spin"
              />
            ) : (
              <XCircle size={16} />
            )}

            {connectionStatus === 'connected'
              ? 'Connected'
              : connectionStatus === 'connecting'
                ? 'Connecting'
                : 'Disconnected'}

          </span>

        </div>


        <div className="
          bg-white/5 border border-white/10
          rounded-xl p-4 space-y-3
        ">

          <p className="text-xs text-slate-400">
            MCP Endpoint
          </p>

          <div className="
            flex items-center justify-between gap-3
          ">

            <code className="
              text-sm text-emerald-300 break-all
            ">
              {endpoint}
            </code>

            <button
              type="button"
              aria-label="Copy MCP endpoint"
              onClick={handleCopyEndpoint}
              className="
                p-2 rounded-lg hover:bg-white/10
              "
            >
              <Copy size={18} />
            </button>

          </div>

          {copyMessage && (
            <p
              role="status"
              className="text-xs text-slate-300"
            >
              {copyMessage}
            </p>
          )}

        </div>


        <div className="
          grid grid-cols-1 sm:grid-cols-3 gap-3
        ">

          <div className="bg-white/5 rounded-xl p-3">

            <p className="text-xs text-slate-400">
              Transport
            </p>

            <p className="text-sm font-semibold mt-1">
              Streamable HTTP
            </p>

          </div>


          <div className="bg-white/5 rounded-xl p-3">

            <p className="text-xs text-slate-400">
              Message Format
            </p>

            <p className="text-sm font-semibold mt-1">
              JSON-RPC 2.0
            </p>

          </div>


          <div className="bg-white/5 rounded-xl p-3">

            <p className="text-xs text-slate-400">
              Authentication
            </p>

            <p className="text-sm font-semibold mt-1">
              JWT Bearer Token
            </p>

          </div>

        </div>

      </section>


      {/* Overview Metrics */}

      <div className="
        grid grid-cols-2 xl:grid-cols-4 gap-4
      ">

        <div className="
          bg-white border border-app-border
          rounded-2xl p-4
        ">

          <Wrench
            size={23}
            className="text-emerald-700 mb-3"
          />

          <p className="text-xs text-app-muted">
            Discovered Tools
          </p>

          <p className="text-2xl font-bold mt-2">
            {tools.length}
          </p>

        </div>


        <div className="
          bg-white border border-app-border
          rounded-2xl p-4
        ">

          <Plug
            size={23}
            className="text-blue-600 mb-3"
          />

          <p className="text-xs text-app-muted">
            Discovery Time
          </p>

          <p className="text-2xl font-bold mt-2">
            {discoveryTime === null
              ? '—'
              : `${discoveryTime} ms`}
          </p>

        </div>


        <div className="
          bg-white border border-app-border
          rounded-2xl p-4
        ">

          <Activity
            size={23}
            className="text-emerald-700 mb-3"
          />

          <p className="text-xs text-app-muted">
            Recorded Executions
          </p>

          <p className="text-2xl font-bold mt-2">
            {executions.length}
          </p>

        </div>


        <div className="
          bg-white border border-app-border
          rounded-2xl p-4
        ">

          <Clock
            size={23}
            className="text-amber-600 mb-3"
          />

          <p className="text-xs text-app-muted">
            Average Execution Time
          </p>

          <p className="text-2xl font-bold mt-2">
            {averageDuration === null
              ? '—'
              : `${averageDuration} ms`}
          </p>

        </div>

      </div>


      {/* Safety Information */}

      <div className="
        bg-emerald-50 border border-emerald-100
        rounded-xl p-4 flex items-start gap-3
      ">

        <ShieldCheck
          size={24}
          className="text-emerald-700 shrink-0"
        />

        <div>

          <p className="
            text-sm font-semibold text-emerald-800
          ">
            Protected MCP Execution
          </p>

          <p className="
            text-xs text-emerald-700 mt-1
          ">
            Read-only tools can be tested directly.
            Cart mutations, order placement and cancellation
            must use protected application workflows.
            Backend authentication and validation remain
            enforced for all tools.
          </p>

        </div>

      </div>


      {/* Error Message */}

      {error && (

        <div
          role="alert"
          className="
            bg-red-50 border border-red-200
            rounded-xl p-4 text-sm text-red-700
            flex items-start gap-2
          "
        >
          <AlertCircle
            size={20}
            className="shrink-0"
          />

          {error}
        </div>

      )}


      {/* Tool Registry */}

      <section className="
        bg-white border border-app-border
        rounded-2xl p-5 space-y-4
      ">

        <h2 className="
          font-heading font-bold text-lg
          flex items-center gap-2
        ">
          <Wrench
            size={22}
            className="text-emerald-700"
          />

          MCP Tool Registry
        </h2>

        <p className="text-sm text-app-muted">
          Tools discovered dynamically from the
          connected MCP server.
        </p>


        {loading ? (

          <LoaderCircle
            size={32}
            className="
              animate-spin text-emerald-700
              mx-auto my-8
            "
          />

        ) : (

          <div className="
            grid grid-cols-1 sm:grid-cols-2
            xl:grid-cols-3 gap-3
          ">

            {tools.map(tool => {

              const readOnly =
                READ_ONLY_TOOLS.has(tool.name)

              return (

                <button
                  key={tool.name}
                  type="button"
                  disabled={executing}
                  onClick={() =>
                    handleSelectTool(tool.name)
                  }
                  className={`
                    border rounded-xl p-4
                    text-left space-y-3
                    disabled:opacity-50
                    ${selectedTool === tool.name
                      ? 'border-emerald-600 bg-emerald-50'
                      : 'border-app-border hover:bg-slate-50'}
                  `}
                >

                  <div className="
                    flex justify-between
                    items-start gap-2
                  ">

                    <Terminal
                      size={21}
                      className="text-emerald-700"
                    />

                    <span className="
                      text-xs text-app-muted
                    ">
                      {TOOL_CATEGORIES[tool.name] ||
                        'Other'}
                    </span>

                  </div>


                  <p className="
                    font-mono text-sm
                    font-semibold break-all
                  ">
                    {tool.name}
                  </p>

                  <p className="
                    text-xs text-app-muted
                    line-clamp-3
                  ">
                    {tool.description ||
                      'No description available'}
                  </p>


                  <span className={`
                    inline-flex items-center gap-1
                    rounded-full px-2 py-1
                    text-xs font-semibold
                    ${readOnly
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'}
                  `}>

                    {readOnly ? (
                      <CheckCircle2 size={13} />
                    ) : (
                      <LockKeyhole size={13} />
                    )}

                    {readOnly
                      ? 'Read-only'
                      : 'Protected workflow'}

                  </span>

                </button>

              )
            })}

          </div>

        )}


        {!loading && tools.length === 0 && (

          <p className="text-sm text-app-muted">
            No MCP tools are currently available.
          </p>

        )}

      </section>


      {/* Tool Playground */}

      <section className="
        bg-white border border-app-border
        rounded-2xl p-5 space-y-4
      ">

        <h2 className="
          font-heading font-bold text-lg
          flex items-center gap-2
        ">
          <Code2
            size={22}
            className="text-emerald-700"
          />

          MCP Tool Playground
        </h2>


        <form
          onSubmit={handleExecute}
          className="space-y-4"
        >

          <label className="block space-y-2">

            <span className="text-sm font-semibold">
              Select Tool
            </span>

            <select
              value={selectedTool}
              disabled={loading || executing}
              onChange={event =>
                handleSelectTool(event.target.value)
              }
              className="
                w-full border border-app-border
                rounded-xl p-3 text-sm bg-white
              "
            >

              <option value="">
                Select an MCP tool
              </option>

              {tools.map(tool => (

                <option
                  key={tool.name}
                  value={tool.name}
                >
                  {tool.name}
                </option>

              ))}

            </select>

          </label>


          {currentTool && (

            <>

              <p className="text-sm text-app-muted">
                {currentTool.description}
              </p>


              {/* Actual MCP Input Schema */}

              <details className="
                border border-app-border
                rounded-xl p-4
              ">

                <summary className="
                  text-sm font-semibold cursor-pointer
                ">
                  View Tool Input Schema
                </summary>

                <pre className="
                  mt-3 bg-slate-900 text-emerald-300
                  rounded-xl p-4 text-xs
                  overflow-x-auto max-h-80
                  overflow-y-auto
                ">
                  {JSON.stringify(
                    currentTool.inputSchema || {},
                    null,
                    2
                  )}
                </pre>

              </details>


              {isReadOnly ? (

                <>

                  <label className="block space-y-2">

                    <span className="text-sm font-semibold">
                      Tool Arguments (JSON)
                    </span>

                    <textarea
                      rows={8}
                      spellCheck={false}
                      disabled={executing}
                      value={argumentsText}
                      onChange={event =>
                        setArgumentsText(event.target.value)
                      }
                      className="
                        w-full bg-slate-900
                        text-emerald-300 rounded-xl
                        p-4 font-mono text-sm
                        focus:outline-none
                        focus:ring-2 focus:ring-emerald-500
                      "
                    />

                  </label>


                  <button
                    type="submit"
                    disabled={
                      executing ||
                      loading ||
                      connectionStatus !== 'connected'
                    }
                    className="
                      bg-emerald-700 text-white
                      rounded-xl px-5 py-3
                      text-sm font-semibold
                      flex items-center gap-2
                      disabled:opacity-50
                    "
                  >

                    {executing ? (

                      <LoaderCircle
                        size={18}
                        className="animate-spin"
                      />

                    ) : (

                      <Play size={18} />

                    )}

                    {executing
                      ? 'Executing Tool...'
                      : 'Execute MCP Tool'}

                  </button>

                </>

              ) : (

                <div className="
                  bg-amber-50 border border-amber-200
                  rounded-xl p-4 flex items-start gap-3
                ">

                  <LockKeyhole
                    size={21}
                    className="text-amber-700 shrink-0"
                  />

                  <div>

                    <p className="
                      text-sm font-semibold text-amber-800
                    ">
                      Protected Tool
                    </p>

                    <p className="
                      text-xs text-amber-700 mt-1
                    ">
                      Use Genie, Cart or Orders to execute
                      this tool through the appropriate
                      application workflow.
                    </p>

                  </div>

                </div>

              )}

            </>

          )}

        </form>

      </section>


      {/* Execution Activity */}

      <section className="
        bg-white border border-app-border
        rounded-2xl p-5 space-y-4
      ">

        <div className="
          flex flex-wrap justify-between
          items-center gap-3
        ">

          <h2 className="
            font-heading font-bold text-lg
            flex items-center gap-2
          ">
            <Activity
              size={22}
              className="text-emerald-700"
            />

            MCP Execution Activity
          </h2>

          <button
            type="button"
            disabled={
              executing || executions.length === 0
            }
            onClick={() => setExecutions([])}
            className="
              text-xs font-semibold text-app-muted
              border border-app-border
              rounded-lg px-3 py-2
              disabled:opacity-50
            "
          >
            Clear Activity
          </button>

        </div>


        <div className="flex flex-wrap gap-3">

          <span className="
            bg-emerald-50 text-emerald-700
            rounded-lg px-3 py-2 text-xs font-semibold
          ">
            Successful: {successfulExecutions}
          </span>

          <span className="
            bg-red-50 text-red-700
            rounded-lg px-3 py-2 text-xs font-semibold
          ">
            Failed: {failedExecutions}
          </span>

        </div>


        {executions.length > 0 ? (

          <ToolExecutionList
            executions={executions}
            isDemo={false}
          />

        ) : (

          <div className="
            bg-slate-50 rounded-xl
            p-8 text-center space-y-2
          ">

            <Terminal
              size={32}
              className="mx-auto text-app-muted"
            />

            <p className="font-semibold text-sm">
              No execution activity yet
            </p>

            <p className="text-xs text-app-muted">
              Execute a read-only MCP tool to inspect
              its arguments, result and execution time.
            </p>

          </div>

        )}

        <p className="text-xs text-app-muted">
          Activity shows the latest 50 executions from
          this playground during the current page visit.
        </p>

      </section>

    </div>
  )
}


export default MCPDashboardPage
