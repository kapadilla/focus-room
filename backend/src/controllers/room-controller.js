import {
  createRoom,
  getUserRooms,
  getRoomById,
  joinRoom,
  leaveRoom,
  closeRoom,
  removeMember,
} from '../services/room-service.js';
import { sendSuccess, sendError } from '../utils/response-utils.js';

const getAllRooms = async (req, res) => {
  const rooms = await getUserRooms(req.user.userId);
  return sendSuccess(res, rooms);
};

const createNewRoom = async (req, res) => {
  const { name } = req.body;
  if (!name) return sendError(res, 400, 'Room name is required');
  const room = await createRoom({ name, hostId: req.user.userId });
  return sendSuccess(res, room, 201);
};

const getRoom = async (req, res) => {
  const room = await getRoomById(req.params.id, req.user.userId);
  return sendSuccess(res, room);
};

const joinExistingRoom = async (req, res) => {
  const { inviteCode } = req.body;
  if (!inviteCode) return sendError(res, 400, 'Invite code is required');
  const room = await joinRoom({ inviteCode, userId: req.user.userId });
  return sendSuccess(res, room);
};

const leaveExistingRoom = async (req, res) => {
  await leaveRoom({ roomId: req.params.id, userId: req.user.userId });
  return sendSuccess(res, { message: 'Left room successfully' });
};

const closeExistingRoom = async (req, res) => {
  await closeRoom({ roomId: req.params.id, hostId: req.user.userId });
  return sendSuccess(res, { message: 'Room closed' });
};

const removeRoomMember = async (req, res) => {
  await removeMember({
    roomId: req.params.id,
    targetUserId: req.params.userId,
    hostId: req.user.userId,
  });
  return sendSuccess(res, { message: 'Member removed' });
};

export {
  getAllRooms,
  createNewRoom,
  getRoom,
  joinExistingRoom,
  leaveExistingRoom,
  closeExistingRoom,
  removeRoomMember,
};