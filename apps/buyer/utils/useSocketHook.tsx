import { useEffect } from 'react';
import { initiatesocket, socket } from './socket';

export const useSocketHook = (pathName:string) => {
  // Initialise Initial socket conenction and console the connection check
    useEffect(() => {
        if (!socket) {
      initiatesocket(pathName,() => {
        console.log('Socket Connected');
      });
    }
  }, [socket]);
  return null;
};
