import { useState, useEffect } from 'react';
import { on, off } from '../services/ws-client.js';
import { getRoom } from '../services/room-service.js';

export const useRoomMembers = (userId, roomId, onNavigate) => {
  const [members, setMembers] = useState([]);

  // Handle real-time WebSocket events
  useEffect(() => {
    const handleUserJoin = ({ userId, username }) => {
      setMembers((prev) => {
        if (prev.some((m) => m.user_id === userId)) return prev;
        return [...prev, { user_id: userId, username, status: 'idle', role: 'member' }];
      });
    };

    const handleUserLeave = ({ userId }) => {
      setMembers((prev) => prev.filter((m) => m.user_id !== userId));
    };

    const handleUserRemoved = ({ userId: removedId }) => {
      if (removedId === userId) { 
        onNavigate('/dashboard');
        return;
      }
      setMembers((prev) => prev.filter((m) => m.user_id !== removedId));
    };

    const handleTimerStart = ({ userId, targetSeconds, startedAt }) => {
      setMembers((prev) =>
        prev.map((m) => {
          if (m.user_id === userId) {
            // Keep the original startedAt to ensure consistency across all viewers
            return { ...m, status: 'active', targetSeconds: Number(targetSeconds), startedAt };
          }
          return m;
        })
      );
    };

    const handleTimerEnd = ({ userId }) => {
      setMembers((prev) =>
        prev.map((m) =>
          m.user_id === userId
            ? { ...m, status: 'idle', startedAt: null, targetSeconds: null }
            : m
        )
      );
    };

    const handleTimerPause = ({ userId, remainingSeconds }) => {
      setMembers((prev) =>
        prev.map((m) =>
          m.user_id === userId
            ? { ...m, status: 'idle', startedAt: null, targetSeconds: remainingSeconds, remainingSeconds }
            : m
        )
      );
    };

    on('user:join', handleUserJoin);
    on('user:leave', handleUserLeave);
    on('user:removed', handleUserRemoved);
    on('timer:start', handleTimerStart);
    on('timer:pause', handleTimerPause);
    on('timer:complete', handleTimerEnd);
    on('timer:cancel', handleTimerEnd);

    return () => {
      off('user:join', handleUserJoin);
      off('user:leave', handleUserLeave);
      off('user:removed', handleUserRemoved);
      off('timer:start', handleTimerStart);
      off('timer:pause', handleTimerPause);
      off('timer:complete', handleTimerEnd);
      off('timer:cancel', handleTimerEnd);
    };
  }, [userId, onNavigate]);

  // Periodic sync: refresh member data every 6 seconds to catch any missed updates
  useEffect(() => {
    if (!roomId) return;

    const syncMembers = async () => {
      try {
        const room = await getRoom(roomId);
        setMembers((prev) => {
          // Only update if there are actual changes to avoid unnecessary re-renders
          const hasChanges = room.members.some((newMember) => {
            const oldMember = prev.find((m) => m.user_id === newMember.user_id);
            if (!oldMember) return true;
            return (
              oldMember.status !== newMember.status ||
              oldMember.startedAt !== newMember.startedAt ||
              oldMember.targetSeconds !== newMember.targetSeconds
            );
          }) || prev.length !== room.members.length;

          return hasChanges ? room.members : prev;
        });
      } catch (err) {
        // Silently handle errors to avoid console spam
        console.debug('[members-sync] Error fetching room:', err.message);
      }
    };

    const interval = setInterval(syncMembers, 5000);
    return () => clearInterval(interval);
  }, [roomId]);

  return { members, setMembers };
};