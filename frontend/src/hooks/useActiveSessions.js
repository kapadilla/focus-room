import { useState, useEffect } from 'react';
import { getSessions } from '../services/session-service.js';
import { isOnline } from '../utils/sw-utils.js';

export const useActiveSessions = () => {
  const [activeSessions, setActiveSessions] = useState(() => {
    const stored = localStorage.getItem('activeSessions');
    return stored ? JSON.parse(stored) : {};
  });

  const fetchActiveSessions = async () => {
    try {
      const sessions = await getSessions();
      const active = {};
      sessions.forEach((s) => {
        if (s.status === 'ongoing' || s.status === 'paused') {
          active[s.room_id] = {
            sessionId: s.id,
            targetSeconds: s.target_time_secs,
            startedAt: new Date(s.start_time).getTime(),
            status: s.status,
          };
        }
      });
      setActiveSessions(active);
      localStorage.setItem('activeSessions', JSON.stringify(active));
    } catch (err) {
      console.error('Failed to fetch sessions:', err);
    }
  };

  useEffect(() => {
    if (isOnline()) {
      fetchActiveSessions();
      const interval = setInterval(fetchActiveSessions, 30000);
      return () => clearInterval(interval);
    }
  }, []);

  const updateSessionTimer = (roomId, sessionData) => {
    const updated = { ...activeSessions, [roomId]: sessionData };
    setActiveSessions(updated);
    localStorage.setItem('activeSessions', JSON.stringify(updated));
  };

  const clearSessionTimer = (roomId) => {
    const updated = { ...activeSessions };
    delete updated[roomId];
    setActiveSessions(updated);
    localStorage.setItem('activeSessions', JSON.stringify(updated));
  };

  return { activeSessions, updateSessionTimer, clearSessionTimer, fetchActiveSessions };
};