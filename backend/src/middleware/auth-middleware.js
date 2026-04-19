import jwt from 'jsonwebtoken';
import { sendError } from '../utils/response-utils.js';

const verifyToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};

const extractToken = (req) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  return authHeader.split(' ')[1];
};

const authMiddleware = (req, res, next) => {
  const token = extractToken(req);
  if (!token) return sendError(res, 401, 'No token provided');

  try {
    const decoded = verifyToken(token);
    req.user = decoded;
    next();
  } catch {
    return sendError(res, 401, 'Invalid or expired token');
  }
};

export { authMiddleware };