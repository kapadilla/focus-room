import { query } from '../config/db.js';

const logSession = async ({ userId, roomId, targetTime }) => {
  const result = await query(
    `INSERT INTO focus_sessions (user_id, room_id, start_time, target_time, remaining_time, status)
     VALUES ($1, $2, NOW(), $3, $3, 'ongoing') RETURNING *`,
    [userId, roomId, targetTime]
  );
  return result.rows[0];
};

const pauseSession = async ({ sessionId, userId }) => {
  const result = await query(
    `UPDATE focus_sessions SET status = 'paused'
     WHERE id = $1 AND user_id = $2 AND status = 'ongoing' RETURNING *`,
    [sessionId, userId]
  );
  if (result.rows.length === 0) throw new Error('Session not found or cannot be paused');
  return result.rows[0];
};

const resumeSession = async ({ sessionId, userId }) => {
  const result = await query(
    `UPDATE focus_sessions SET status = 'ongoing'
     WHERE id = $1 AND user_id = $2 AND status = 'paused' RETURNING *`,
    [sessionId, userId]
  );
  if (result.rows.length === 0) throw new Error('Session not found or cannot be resumed');
  return result.rows[0];
};

const completeSession = async ({ sessionId, userId }) => {
  const result = await query(
    `UPDATE focus_sessions SET status = 'completed', end_time = NOW(), remaining_time = '0'
     WHERE id = $1 AND user_id = $2 AND status IN ('ongoing', 'paused') RETURNING *`,
    [sessionId, userId]
  );
  if (result.rows.length === 0) throw new Error('Session not found or already ended');
  return result.rows[0];
};

const cancelSession = async ({ sessionId, userId }) => {
  const result = await query(
    `UPDATE focus_sessions SET status = 'cancelled', end_time = NOW()
     WHERE id = $1 AND user_id = $2 AND status IN ('ongoing', 'paused') RETURNING *`,
    [sessionId, userId]
  );
  if (result.rows.length === 0) throw new Error('Session not found or already ended');
  return result.rows[0];
};

const getSessionHistory = async (userId) => {
  const result = await query(
    `SELECT fs.*, r.name AS room_name FROM focus_sessions fs
     JOIN rooms r ON r.id = fs.room_id
     WHERE fs.user_id = $1
     ORDER BY fs.start_time DESC`,
    [userId]
  );
  return result.rows;
};

const getSessionStats = async (userId) => {
  const totalsResult = await query(
    `SELECT
       COUNT(*) FILTER (WHERE status = 'completed') AS sessions_completed,
       COALESCE(SUM(target_time) FILTER (WHERE status = 'completed'), '0') AS total_focus_time
     FROM focus_sessions WHERE user_id = $1`,
    [userId]
  );

  const dailyResult = await query(
    `SELECT DATE(start_time) AS day, COUNT(*) AS sessions, SUM(target_time) AS focus_time
     FROM focus_sessions
     WHERE user_id = $1 AND status = 'completed' AND start_time >= NOW() - INTERVAL '7 days'
     GROUP BY day ORDER BY day`,
    [userId]
  );

  return {
    ...totalsResult.rows[0],
    daily: dailyResult.rows,
  };
};

export { logSession, pauseSession, resumeSession, completeSession, cancelSession, getSessionHistory, getSessionStats };