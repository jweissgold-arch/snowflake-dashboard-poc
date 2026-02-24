import { disconnectSocket } from "@/lib/socket"

export function clearClientSession() {
  disconnectSocket()
}

export function logout() {
  disconnectSocket()

  if (typeof window === "undefined") return

  fetch("/sfc-endpoint/logout", {
    method: "GET",
    credentials: "include",
  })
    .catch(() => {})
    .finally(() => {
      window.location.reload()
    })
}
