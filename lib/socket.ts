"use client";

import { io, type Socket } from "socket.io-client";
import { useAuthStore } from "../store/authStore";

const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL ?? "http://localhost:4000";

export const socket: Socket = io(socketUrl, {
  autoConnect: false,
  auth: {
    token: useAuthStore.getState().token ?? ""
  }
});

export const syncSocketAuth = () => {
  socket.auth = { token: useAuthStore.getState().token ?? "" };
};

