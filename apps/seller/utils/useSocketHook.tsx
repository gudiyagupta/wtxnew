import { useEffect } from 'react';
import { initiateSocket, socket } from './socket';

interface Props {
  pathName?: string,
  type?: string
}
export const useSocketHook = ({ pathName = '', type = '' }: Props= {}) => {
  useEffect(() => {
    if (!socket) {
      console.log("socket", socket)
      initiateSocket(type, () => {
        console.log('connected');
      });
    }
  }, [socket]);
  return null;
};
