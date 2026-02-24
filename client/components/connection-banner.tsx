import { useState, useEffect } from "react"
import { AlertCircle } from "lucide-react"
import { useSocketStatus } from "@/hooks/use-socket-status"

export function ConnectionBanner() {
    const isConnected = useSocketStatus()
    const [hasConnected, setHasConnected] = useState(false)
    const [wasDisconnected, setWasDisconnected] = useState(false)

    useEffect(() => {
        if (isConnected) {
            if (!hasConnected) {
                setHasConnected(true)
            } else if (wasDisconnected) {
                setWasDisconnected(false)
                window.location.reload()
            }
        } else if (hasConnected) {
            setWasDisconnected(true)
        }
    }, [isConnected, hasConnected, wasDisconnected])

    if (isConnected) return null

    return (
        <div className="bg-destructive text-destructive-foreground px-4 py-2 flex items-center justify-center gap-2 z-[100] animate-in fade-in slide-in-from-top duration-300">
            <AlertCircle className="h-4 w-4 text-white" />
            <span className="text-sm font-medium text-white">
                Server is disconnected. Please try again later.
            </span>
        </div>
    )
}
