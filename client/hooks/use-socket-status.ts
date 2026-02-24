import { useState, useEffect } from 'react'
import { getSocket } from '../lib/socket'

export function useSocketStatus() {
    const [isConnected, setIsConnected] = useState(getSocket().connected)

    useEffect(() => {
        const socket = getSocket()

        function onConnect() {
            setIsConnected(true)
        }

        function onDisconnect() {
            setIsConnected(false)
        }

        socket.on('connect', onConnect)
        socket.on('disconnect', onDisconnect)
        setIsConnected(socket.connected)

        return () => {
            socket.off('connect', onConnect)
            socket.off('disconnect', onDisconnect)
        }
    }, [])

    return isConnected
}
