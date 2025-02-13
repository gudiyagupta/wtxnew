import { useEffect } from 'react';
import { initiatesocket, socket } from './socket';

interface Props {
  pathName?: string,
  type?: string
}
export const useSocketHook = ({ pathName = '', type = '' }: Props= {}) => {
  useEffect(() => {
    if (!socket) {
      console.log("socket", socket)
      initiatesocket(pathName, type, () => {
        console.log('connected');
      });
    }
  }, [socket]);
  return null;
};
