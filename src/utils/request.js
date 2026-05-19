const BASE_URL = import.meta.env.VITE_API_BASE_URL || ''

async function parseResponse(response) {
  const result = await response.json()
  if (result.code !== '200') {
    const error = new Error(result.message || '请求失败')
    error.code = result.code
    throw error
  }
  return result.data
}

export async function request(url, options = {}) {
  const response = await fetch(`${BASE_URL}${url}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  })
  return parseResponse(response)
}
