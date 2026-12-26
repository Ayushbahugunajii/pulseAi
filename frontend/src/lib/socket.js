import { io } from "socket.io-client";

let socket = null;

export function getSocket() {
  if (!socket) {
    const target = import.meta.env.VITE_BACKEND_URL || window.location.origin;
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
