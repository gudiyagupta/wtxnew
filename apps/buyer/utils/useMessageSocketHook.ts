import { useEffect } from 'react';
import { messageInitiatesocket,Messagesocket } from './messageSocket';

export const useMessageSocketHook = () => {
  // Initialise Initial socket conenction and console the connection check
    useEffect(() => {
        if (!Messagesocket) {
        messageInitiatesocket(() => {
        console.log("Message socket Connected",Messagesocket)
      });
    }
  }, [Messagesocket]);
  return Messagesocket;
};
