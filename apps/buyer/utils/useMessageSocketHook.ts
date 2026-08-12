import { useEffect, useState } from 'react';
import type { Socket } from 'socket.io-client';
import { messageInitiatesocket, Messagesocket } from './messageSocket';

export const useMessageSocketHook = () => {
  // Hold the socket in state: the module-level `Messagesocket` is assigned outside of
  // React, so without this a component that rendered before the connection existed
  // never re-runs its effects and its listeners are never attached.
  const [socket, setSocket] = useState<Socket | undefined>(Messagesocket);

  useEffect(() => {
    if (Messagesocket) {
      setSocket(Messagesocket);
      return;
    }
    messageInitiatesocket(() => {
      setSocket(Messagesocket);
    });
    // `io()` assigns synchronously, so publish the instance without waiting for connect.
    setSocket(Messagesocket);
  }, []);

  return socket;
};
