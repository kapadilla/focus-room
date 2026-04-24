import { startSession, pauseSession, resumeSession, completeSession, cancelSession } from '../services/session-service.js';
import { send } from '../services/ws-client.js';

export const useTimerHandlers = (roomId, user, sessionId, setSessionId, setSessionData, setMembers) => {
  const handleTimerStart = async (targetSeconds) => {
    const session = await startSession(roomId, targetSeconds);
    setSessionId(session.id);
    setSessionData(session);
    send('timer:start', { userId: user.id, targetSeconds, startedAt: Date.now() });
    setMembers((prev) =>
      prev.map((m) => m.user_id === user.id ? { ...m, status: 'active', targetSeconds, startedAt: Date.now() } : m)
    );
  };

  const handleTimerPause = async () => {
    if (sessionId) {
      const paused = await pauseSession(sessionId);
      const remainingSeconds = paused.remaining_time_secs;
      send('timer:pause', { userId: user.id, remainingSeconds });
      setMembers((prev) =>
        prev.map((m) => m.user_id === user.id ? { ...m, status: 'idle', startedAt: null, targetSeconds: remainingSeconds, remainingSeconds } : m)
      );
    }
  };

  const handleTimerResume = async () => {
    if (sessionId) {
      const updated = await resumeSession(sessionId);
      setSessionData(updated);
      const remainingSeconds = updated.remaining_time_secs;
      send('timer:start', { userId: user.id, targetSeconds: remainingSeconds, startedAt: Date.now() });
      setMembers((prev) =>
        prev.map((m) => m.user_id === user.id ? { ...m, status: 'active', targetSeconds: remainingSeconds, startedAt: Date.now() } : m)
      );
    }
  };

  const handleTimerComplete = async () => {
    if (sessionId) await completeSession(sessionId);
    setSessionId(null);
    setSessionData(null);
    send('timer:complete', { userId: user.id });
    setMembers((prev) =>
      prev.map((m) => m.user_id === user.id ? { ...m, status: 'idle', startedAt: null, targetSeconds: null } : m)
    );
  };

  const handleTimerCancel = async () => {
    if (sessionId) await cancelSession(sessionId);
    setSessionId(null);
    setSessionData(null);
    send('timer:cancel', { userId: user.id });
    setMembers((prev) =>
      prev.map((m) => m.user_id === user.id ? { ...m, status: 'idle', startedAt: null, targetSeconds: null } : m)
    );
  };

  return { handleTimerStart, handleTimerPause, handleTimerResume, handleTimerComplete, handleTimerCancel };
};