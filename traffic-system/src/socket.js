import io from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_NODE_URL || 'http://localhost:5000';

export const socket = io(SOCKET_URL, {
  autoConnect: false,
  reconnection: true,
});

let refCount = 0;

/**
 * Acquire the shared Socket.IO connection for a mounted component.
 * Connects only when the first subscriber mounts.
 */
export function acquireSocket() {
  refCount += 1;
  if (!socket.connected) {
    socket.connect();
  }
  return socket;
}

/**
 * Release the shared Socket.IO connection on unmount.
 * Disconnects only when the last subscriber unmounts.
 */
export function releaseSocket() {
  refCount = Math.max(0, refCount - 1);
  if (refCount === 0 && socket.connected) {
    socket.disconnect();
  }
}
