import { io } from "socket.io-client";

const rawUrls = import.meta.env.VITE_BASE_URL || "http://localhost:4000";
const urls = rawUrls.split(",").map((url) => url.trim());

// url separator
const SOCKET_URL = import.meta.env.DEV ? urls[0] : urls[1] || urls[0];

export const socket = io(SOCKET_URL, {
  autoConnect: false,
  withCredentials: true,
});
