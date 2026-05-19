import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

let socket = null;

const getSocket = () => {
  if (!socket) {
    socket = io(SOCKET_URL, { transports: ['websocket', 'polling'] });
  }
  return socket;
};

export const useSocket = (expertId, onSlotBooked) => {
  const cbRef = useRef(onSlotBooked);
  cbRef.current = onSlotBooked;

  useEffect(() => {
    if (!expertId) return;
    const s = getSocket();

    s.emit('join-expert-room', expertId);

    const handler = (data) => cbRef.current && cbRef.current(data);
    s.on('slot-booked', handler);

    return () => {
      s.emit('leave-expert-room', expertId);
      s.off('slot-booked', handler);
    };
  }, [expertId]);
};
