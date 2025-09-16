import { useEffect } from 'react';
import { initiatesocket, socket } from './socket';

export const useSocketHook = () => {
  useEffect(() => {
    if (!socket) {
      initiatesocket(() => {
        console.log('connected');
      });
    }
  }, [socket]);
  return null;
};
