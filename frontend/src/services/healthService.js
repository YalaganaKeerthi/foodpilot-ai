import api from './api'

export async function checkBackendHealth() {
  const response = await api.get('/openapi.json')

  return {
    connected: true,

    name: response.data.info?.title,

    version: response.data.info?.version,

    endpoints: Object.keys(
      response.data.paths || {}
    ),
  }
}