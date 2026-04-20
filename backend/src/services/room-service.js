import { query } from '../config/db.js';
import { randomBytes } from 'crypto';

const generateInviteCode = () => randomBytes(4).toString('hex').toUpperCase();

const createRoom = async ({ name, hostId }) => {
  const inviteCode = generateInviteCode();
  const roomResult = await query(
    'INSERT INTO rooms (name, invite_code, created_by) VALUES ($1, $2, $3) RETURNING *',
    [name, inviteCode, hostId]
  );
  const room = roomResult.rows[0];

  await query(
    'INSERT INTO room_members (room_id, user_id, role) VALUES ($1, $2, $3)',
    [room.id, hostId, 'host']
  );

  return room;
};

const getUserRooms = async (userId) => {
  const result = await query(
    `SELECT r.* FROM rooms r
     JOIN room_members rm ON rm.room_id = r.id
     WHERE rm.user_id = $1 AND rm.status IN ('active', 'idle')
     ORDER BY r.created_at DESC`,
    [userId]
  );
  return result.rows;
};

const getRoomById = async (roomId, userId) => {
  const roomResult = await query('SELECT * FROM rooms WHERE id = $1', [roomId]);
  if (roomResult.rows.length === 0) throw new Error('Room not found');

  const membersResult = await query(
    `SELECT rm.*, u.username FROM room_members rm
     JOIN users u ON u.id = rm.user_id
     WHERE rm.room_id = $1 AND rm.status IN ('active', 'idle')`,
    [roomId]
  );

  return { ...roomResult.rows[0], members: membersResult.rows };
};

const joinRoom = async ({ inviteCode, userId }) => {
  const roomResult = await query(
    "SELECT * FROM rooms WHERE invite_code = $1 AND status = 'active'",
    [inviteCode]
  );
  if (roomResult.rows.length === 0) throw new Error('Invalid or closed room');

  const room = roomResult.rows[0];
  await query(
    `INSERT INTO room_members (room_id, user_id, role)
     VALUES ($1, $2, 'member')
     ON CONFLICT (room_id, user_id)
     DO UPDATE SET status = 'idle', left_at = NULL`,
    [room.id, userId]
  );

  return room;
};

const leaveRoom = async ({ roomId, userId }) => {
  await query(
    "UPDATE room_members SET status = 'left', left_at = NOW() WHERE room_id = $1 AND user_id = $2",
    [roomId, userId]
  );
};

const closeRoom = async ({ roomId, hostId }) => {
  const result = await query(
    "SELECT * FROM room_members WHERE room_id = $1 AND user_id = $2 AND role = 'host'",
    [roomId, hostId]
  );
  if (result.rows.length === 0) throw new Error('Only the host can close this room');

  await query("UPDATE rooms SET status = 'closed' WHERE id = $1", [roomId]);
};

const removeMember = async ({ roomId, targetUserId, hostId }) => {
  const result = await query(
    "SELECT * FROM room_members WHERE room_id = $1 AND user_id = $2 AND role = 'host'",
    [roomId, hostId]
  );
  if (result.rows.length === 0) throw new Error('Only the host can remove members');

  await query(
    "UPDATE room_members SET status = 'removed', left_at = NOW() WHERE room_id = $1 AND user_id = $2",
    [roomId, targetUserId]
  );
};

export { createRoom, getUserRooms, getRoomById, joinRoom, leaveRoom, closeRoom, removeMember };