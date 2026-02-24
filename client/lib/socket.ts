import { io, Socket } from 'socket.io-client'

const SOCKET_URL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_PUBLIC_SOCKET_URL) ||
  (typeof import.meta !== 'undefined' && import.meta.env?.PROD
    ? window.location.origin
    : 'http://localhost:5000')

let socket: Socket | null = null
let currentUser: string | null = null
let currentRole: string | null = null

export function getSocket(): Socket {
  if (!socket) {
    socket = io(SOCKET_URL, {
      autoConnect: true,
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
    })

    socket.on('connect', () => {
      console.log('Socket.IO connected')
    })

    socket.on('disconnect', () => {
      console.log('Socket.IO disconnected')
    })

    socket.on('connect_error', (error) => {
      console.error('Socket.IO connection error:', error.message)
    })

    socket.on('reconnect_attempt', (attempt) => {
      if (attempt === 5 && typeof window !== 'undefined') {
        window.location.reload()
      }
    })

    socket.on('server:connected', (data) => {
      console.log('Server connected:', data)
      if (data?.user) {
        currentUser = data.user
      }
      if (data?.role) {
        currentRole = data.role
      }
    })

    socket.on('server:error', (data) => {
      console.error('Server error:', data)
    })
  }

  return socket
}

export function getCurrentUser(): string | null {
  return currentUser
}

export function getCurrentRole(): string | null {
  return currentRole
}

export function emitWithResponse<T>(
  event: string,
  responseEvent: string,
  payload?: unknown,
  timeout = 20000
): Promise<T> {
  return new Promise((resolve, reject) => {
    const s = getSocket()

    const timer = setTimeout(() => {
      s.off(responseEvent, handler)
      reject(new Error(`Timeout waiting for ${responseEvent}`))
    }, timeout)

    const handler = (data: T) => {
      clearTimeout(timer)
      s.off(responseEvent, handler)
      resolve(data)
    }

    s.on(responseEvent, handler)

    if (payload !== undefined) {
      s.emit(event, payload)
    } else {
      s.emit(event)
    }
  })
}

export function disconnectSocket(): void {
  if (socket) {
    socket.disconnect()
    socket = null
    currentUser = null
    currentRole = null
  }
}
