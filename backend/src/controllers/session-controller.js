import {
  logSession,
  pauseSession,
  resumeSession,
  completeSession,
  cancelSession,
  getSessionHistory,
  getSessionStats,
} from '../services/session-service.js';
import { sendSuccess, sendError } from '../utils/response-utils.js';

const getSessions = async (req, res) => {
  const sessions = await getSessionHistory(req.user.userId);
  return sendSuccess(res, sessions);
};

const getStats = async (req, res) => {
  const stats = await getSessionStats(req.user.userId);
  return sendSuccess(res, stats);
};

const startSession = async (req, res) => {
  const { roomId, targetTime } = req.body;
  if (!roomId || !targetTime) {
    return sendError(res, 400, 'roomId and targetTime are required');
  }
  const session = await logSession({ userId: req.user.userId, roomId, targetTime });
  return sendSuccess(res, session, 201);
};

const pause = async (req, res) => {
  const session = await pauseSession({ sessionId: req.params.id, userId: req.user.userId });
  return sendSuccess(res, session);
};

const resume = async (req, res) => {
  const session = await resumeSession({ sessionId: req.params.id, userId: req.user.userId });
  return sendSuccess(res, session);
};

const complete = async (req, res) => {
  const session = await completeSession({ sessionId: req.params.id, userId: req.user.userId });
  return sendSuccess(res, session);
};

const cancel = async (req, res) => {
  const session = await cancelSession({ sessionId: req.params.id, userId: req.user.userId });
  return sendSuccess(res, session);
};

export { getSessions, getStats, startSession, pause, resume, complete, cancel };