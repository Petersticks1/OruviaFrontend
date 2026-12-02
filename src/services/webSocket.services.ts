import type { InquiryMessageDto } from './types'

export type InquirySocketEvent =
  | { type: 'new_message'; message?: InquiryMessageDto; data?: InquiryMessageDto }
  | { type: 'typing'; is_typing?: boolean; user_id?: string; role?: string }
  | { type: 'messages_read'; read_by?: string; read_at?: string }
  | { type: 'presence'; online?: boolean; participants?: Array<{ user_id?: string; role?: string; online?: boolean }> }
  | { type: 'inquiry_closed'; closed_by?: string }
  | { type: string; [key: string]: unknown }

export interface InquiryWebSocketHandlers {
  onOpen?: () => void
  onClose?: (event: CloseEvent) => void
  onError?: () => void
  onEvent?: (event: InquirySocketEvent) => void
}

export function buildInquiryWebSocketUrl(
  inquiryId: string,
  token: string,
  wsPath?: string | null,
): string {
  const apiUrl = (import.meta.env['VITE_API_URL'] as string | undefined) || '/api/v1'
  const fallbackOrigin =
    typeof window !== 'undefined' ? window.location.origin : 'https://api.oruvia.workers.dev'

  let wsOrigin: string
  let basePrefix = ''

  if (apiUrl.startsWith('http://') || apiUrl.startsWith('https://')) {
    const parsed = new URL(apiUrl)
    wsOrigin = `${parsed.protocol === 'https:' ? 'wss:' : 'ws:'}//${parsed.host}`
    basePrefix = parsed.pathname.replace(/\/$/, '')
  } else {
    const parsed = new URL(fallbackOrigin)
    wsOrigin = `${parsed.protocol === 'https:' ? 'wss:' : 'ws:'}//${parsed.host}`
    basePrefix = apiUrl.replace(/\/$/, '')
  }

  const resolvedPath = wsPath
    ? wsPath.startsWith('/')
      ? wsPath
      : `/${wsPath}`
    : `${basePrefix}/inquiries/${inquiryId}/ws`

  const separator = resolvedPath.includes('?') ? '&' : '?'
  return `${wsOrigin}${resolvedPath}${separator}token=${encodeURIComponent(token)}`
}

export class InquiryWebSocketClient {
  private socket: WebSocket | null = null
  private reconnectTimer: number | null = null
  private reconnectAttempts = 0
  private readonly maxReconnectAttempts = 5
  private manuallyClosed = false

  private readonly inquiryId: string
  private readonly token: string
  private readonly wsPath?: string | null
  private readonly handlers: InquiryWebSocketHandlers

  constructor(
    inquiryId: string,
    token: string,
    handlers: InquiryWebSocketHandlers,
    wsPath?: string | null,
  ) {
    this.inquiryId = inquiryId
    this.token = token
    this.handlers = handlers
    this.wsPath = wsPath
  }

  connect(): void {
    if (!this.inquiryId || !this.token || typeof WebSocket === 'undefined') return
    this.manuallyClosed = false
    this.openSocket()
  }

  private openSocket(): void {
    const url = buildInquiryWebSocketUrl(this.inquiryId, this.token, this.wsPath)
    const ws = new WebSocket(url)
    this.socket = ws

    ws.onopen = () => {
      this.reconnectAttempts = 0
      this.handlers.onOpen?.()
    }

    ws.onmessage = (msgEvent) => {
      try {
        const parsed = JSON.parse(String(msgEvent.data)) as InquirySocketEvent
        this.handlers.onEvent?.(parsed)
      } catch {
        // Ignore non-JSON frames
      }
    }

    ws.onerror = () => {
      this.handlers.onError?.()
    }

    ws.onclose = (closeEvent) => {
      this.socket = null
      this.handlers.onClose?.(closeEvent)

      if (!this.manuallyClosed && this.reconnectAttempts < this.maxReconnectAttempts) {
        const delayMs = Math.min(1000 * 2 ** this.reconnectAttempts, 15000)
        this.reconnectAttempts += 1
        this.reconnectTimer = window.setTimeout(() => {
          this.openSocket()
        }, delayMs)
      }
    }
  }

  sendTyping(isTyping: boolean): void {
    if (this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify({ type: 'typing', is_typing: isTyping }))
    }
  }

  disconnect(): void {
    this.manuallyClosed = true
    if (this.reconnectTimer !== null) {
      window.clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }
    if (this.socket) {
      this.socket.close(1000, 'Client disconnected')
      this.socket = null
    }
  }
}
