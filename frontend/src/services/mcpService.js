
import api from './api'

import {
  notifyCartChanged,
} from '../utils/cartEvents'


let requestId = 0

let protocolVersion = '2025-03-26'

let initializedToken = null

let initializationPromise = null

let initializationToken = null


async function sendRequest(
  method,
  params = {},
  notification = false
) {
  const payload = {
    jsonrpc: '2.0',
    method,
    params,
  }

  if (!notification) {
    payload.id = ++requestId
  }

  const response = await api.post(
    '/mcp',
    payload,
    {
      headers: {
        Accept: 'application/json, text/event-stream',

        'MCP-Protocol-Version': protocolVersion,
      },
    }
  )

  if (notification) {
    return null
  }

  const data = response.data

  if (data?.error) {
    throw new Error(
      data.error.message || 'MCP request failed'
    )
  }

  if (
    !data ||
    !Object.hasOwn(data, 'result')
  ) {
    throw new Error('Invalid MCP response')
  }

  return data.result
}


// Initialize MCP connection.

export async function initializeMCP() {
  const token = sessionStorage.getItem(
    'foodpilot_access_token'
  )

  if (!token) {
    throw new Error('Authentication is required')
  }

  if (initializedToken === token) {
    return
  }

  if (initializationPromise) {
    if (initializationToken === token) {
      return initializationPromise
    }

    try {
      await initializationPromise
    } catch {
      // Retry initialization for the current token.
    }

    return initializeMCP()
  }

  initializationToken = token

  initializationPromise = (async () => {
    const result = await sendRequest(
      'initialize',
      {
        protocolVersion: '2025-03-26',

        capabilities: {},

        clientInfo: {
          name: 'FoodPilot AI Web',
          version: '1.0.0',
        },
      }
    )

    if (
      sessionStorage.getItem(
        'foodpilot_access_token'
      ) !== token
    ) {
      throw new Error('Authentication session changed')
    }

    protocolVersion =
      result.protocolVersion || '2025-03-26'

    await sendRequest(
      'notifications/initialized',
      {},
      true
    )

    if (
      sessionStorage.getItem(
        'foodpilot_access_token'
      ) !== token
    ) {
      throw new Error('Authentication session changed')
    }

    initializedToken = token
  })()

  try {
    await initializationPromise

  } finally {
    initializationPromise = null
    initializationToken = null
  }
}


// Discover available MCP tools.

export async function listMCPTools() {
  await initializeMCP()

  const result = await sendRequest(
    'tools/list'
  )

  return result.tools || []
}


// Execute MCP tool.

export async function callMCPTool(
  toolName,
  args = {}
) {
  await initializeMCP()

  const result = await sendRequest(
    'tools/call',
    {
      name: toolName,
      arguments: args,
    }
  )

  const textContent = result.content
    ?.filter(item => item.type === 'text')
    .map(item => item.text)
    .join('\n')

  if (result.isError) {
    throw new Error(
      textContent || 'MCP tool execution failed'
    )
  }

  let output = result

  if (result.structuredContent != null) {
    output = result.structuredContent

  } else if (textContent) {
    try {
      output = JSON.parse(textContent)

    } catch {
      output = textContent
    }
  }

  // Synchronize the global cart after
  // successful MCP mutations.

  if (
    toolName === 'add_to_cart' ||
    toolName === 'place_order'
  ) {
    notifyCartChanged()
  }

  return output
}
