import { useEffect } from 'react';
import { initiateSocket, socket } from './socket';

interface Props {
  pathName?: string;
  type?: string;
}

export const useSocketHook = ({ pathName = '', type = '' }: Props = {}) => {
  useEffect(() => {
    if (type === 'payx' || !socket) {
      initiateSocket(type, () => {
        console.log('connected');
      });
    }
  }, [socket, type]);
  return null;
};
