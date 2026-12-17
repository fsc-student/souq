"use client";

import { io, type Socket } from "socket.io-client";

// One Socket.IO connection per browser tab. The session cookie goes with it (withCredentials).
// Without NEXT_PUBLIC_REALTIME_URL the browser connects to the same site (production behind Nginx).
let socket: Socket | null = null;

export function getSocket() {
  if (!socket) {
    const url = process.env.NEXT_PUBLIC_REALTIME_URL;
    const options = { withCredentials: true, transports: ["websocket", "polling"] };
    socket = url ? io(url, options) : io(options);
  }
  return socket;
}
