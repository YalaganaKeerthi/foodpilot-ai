export function getApiError(error) {
  if (error.code === 'ECONNABORTED') {
    return 'Request timed out. Please try again.'
  }

  if (!error.response) {
    return 'Unable to connect to the backend server.'
  }

  const status = error.response.status
  const detail = error.response.data?.detail

  if (status === 401) {
    return 'Your session is invalid or expired.'
  }

  if (status === 403) {
    return 'You do not have permission for this action.'
  }

  if (status === 404) {
    return 'The requested resource was not found.'
  }

  if (status === 422) {
    return 'Invalid request. Please check your input.'
  }

  if (status === 429) {
    return 'Too many requests. Please try again later.'
  }

  if (status >= 500) {
    return 'Backend server error. Please try again.'
  }

  if (typeof detail === 'string') {
    return detail
  }

  return 'Something went wrong. Please try again.'
}