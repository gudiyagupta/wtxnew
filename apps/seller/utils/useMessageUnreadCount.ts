import { useEffect, useRef } from 'react';
import { useQuery } from '@apollo/client';
import type { Socket } from 'socket.io-client';

import { GET_MSG_UNREAD_COUNT } from '../graphql/queries';
import { SOCKET_MESSAGE_EVENTS } from './socket_constant';
import { useMessageSocketHook } from './useMessageSocketHook';

/**
 * Single source for the "Messages" unread badge (left-nav hamburger + top bar).
 *
 * The `unReadCount` socket payload cannot be trusted as the badge value: after a chat
 * is opened (joinGroup -> messages marked seen) the server pushes a `total` that does
 * not match what the GraphQL `unreadCount` query returns on a refresh — observed as the
 * badge walking 4 -> 3 -> 0 while the real total was still 3. So the socket event is
 * treated as a "the count changed" signal only, and the GraphQL query stays the source
 * of truth. Every badge then agrees with what a page reload would show.
 */
const REFRESH_DEBOUNCE_MS = 400;

const refreshers = new Set<() => void>();
let boundSocket: Socket | null = null;
let debounceTimer: ReturnType<typeof setTimeout> | null = null;

const runRefreshers = () => {
  debounceTimer = null;
  // Every badge watches the same query and Apollo dedupes identical in-flight
  // requests, so a burst of socket events costs one round trip regardless of how
  // many badges are mounted.
  refreshers.forEach((refresh) => refresh());
};

const scheduleRefresh = () => {
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(runRefreshers, REFRESH_DEBOUNCE_MS);
};

const unbindSocket = () => {
  if (!boundSocket) return;
  boundSocket.off(SOCKET_MESSAGE_EVENTS.UNREAD_COUNT, scheduleRefresh);
  boundSocket.off(SOCKET_MESSAGE_EVENTS.NEW_MESSAGE, scheduleRefresh);
  boundSocket.off('connect', scheduleRefresh);
  boundSocket = null;
};

const bindSocket = (socket: Socket) => {
  if (boundSocket === socket) return;
  unbindSocket();
  boundSocket = socket;
  socket.on(SOCKET_MESSAGE_EVENTS.UNREAD_COUNT, scheduleRefresh);
  socket.on(SOCKET_MESSAGE_EVENTS.NEW_MESSAGE, scheduleRefresh);
  // The FE never asks for the count, so without this the badge stays stale after a
  // dropped connection until the next message or a hard refresh.
  socket.on('connect', scheduleRefresh);
};

const subscribeToUnreadChanges = (socket: Socket, refresh: () => void) => {
  refreshers.add(refresh);
  bindSocket(socket);
  return () => {
    refreshers.delete(refresh);
    if (refreshers.size === 0) {
      if (debounceTimer) {
        clearTimeout(debounceTimer);
        debounceTimer = null;
      }
      unbindSocket();
    }
  };
};

/**
 * Runs `onUnreadChange` on the same debounced signal the badge uses.
 *
 * For views that keep their own per-chat unread numbers: local arithmetic cannot know
 * what the server already counted as read (e.g. the server keeps us joined to a direct
 * chat room after we go back to the list, so it marks new messages read while the list
 * would happily add 1), so those views have to re-read the server's numbers.
 */
export const useUnreadCountSignal = (onUnreadChange: () => void) => {
  const messageSocket = useMessageSocketHook();
  const handlerRef = useRef(onUnreadChange);
  useEffect(() => {
    handlerRef.current = onUnreadChange;
  }, [onUnreadChange]);

  useEffect(() => {
    if (!messageSocket) return;
    return subscribeToUnreadChanges(messageSocket, () => handlerRef.current?.());
  }, [messageSocket]);
};

export const useMessageUnreadCount = () => {
  const messageSocket = useMessageSocketHook();
  // cache-and-network so a remount shows the last known value instead of flashing 0,
  // and so a refetch by any one badge updates the others through the Apollo cache.
  const { data, refetch } = useQuery(GET_MSG_UNREAD_COUNT, {
    fetchPolicy: 'cache-and-network',
  });

  const refetchRef = useRef(refetch);
  useEffect(() => {
    refetchRef.current = refetch;
  }, [refetch]);

  useEffect(() => {
    if (!messageSocket) return;
    return subscribeToUnreadChanges(messageSocket, () => {
      refetchRef.current?.().catch(() => undefined);
    });
  }, [messageSocket]);

  return {
    unreadMessageCount: Number(data?.unreadCount?.total) || 0,
    notificationCount: Number(data?.unreadCount?.notificationCount) || 0,
    refetchUnreadCount: refetch,
  };
};
