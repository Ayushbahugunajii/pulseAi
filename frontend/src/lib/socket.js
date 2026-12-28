import { io } from "socket.io-client";
import { BACKEND_ORIGIN } from "@/lib/api";

let socket = null;

export function getSocket() {
  if (!socket) {
    const target =
      (import.meta.env.VITE_BACKEND_URL || "").replace(/\/$/, "") ||
      BACKEND_ORIGIN ||
      window.location.origin;
    socket = io(target, {
      withCredentials: true,
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    });
  }
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
