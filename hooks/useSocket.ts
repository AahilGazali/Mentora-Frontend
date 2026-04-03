"use client";

import { useEffect, useState } from "react";
import { socket, syncSocketAuth } from "../lib/socket";
import { useAuthStore } from "../store/authStore";
import type { Socket } from "socket.io-client";

export function useSocket(): { socket: Socket; isConnected: boolean } {
  const token = useAuthStore((s) => s.token);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!token) return;

    syncSocketAuth();

    const onConnect = () => setIsConnected(true);
    const onDisconnect = () => setIsConnected(false);

    if (!socket.connected) socket.connect();
    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.disconnect();
    };
  }, [token]);

  return { socket, isConnected };
}

