import { FetchClient } from './fetch'
import { mockServer } from '../mock'

function toNumber(value: string, fallback: number) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

function toBoolean(value: string) {
  return value === 'true'
}

export const requestConfig = {
  appTitle: import.meta.env.VITE_APP_TITLE,
  apiBaseURL: import.meta.env.VITE_API_BASE_URL,
  apiTimeout: toNumber(import.meta.env.VITE_API_TIMEOUT, 5000),
  enableMock: toBoolean(import.meta.env.VITE_ENABLE_MOCK)
} as const

export const request = new FetchClient({
  baseURL: requestConfig.apiBaseURL,
  timeout: requestConfig.apiTimeout,
  headers: {
    Accept: 'application/json'
  },
  mockResolver: requestConfig.enableMock ? mockServer.resolve : undefined
})
