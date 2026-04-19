import { registerUser, loginUser } from '../services/auth-service.js';
import { sendSuccess, sendError } from '../utils/response-utils.js';

const register = async (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    return sendError(res, 400, 'username, email, and password are required');
  }
  const result = await registerUser({ username, email, password });
  return sendSuccess(res, result, 201);
};

const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return sendError(res, 400, 'email and password are required');
  }
  const result = await loginUser({ email, password });
  return sendSuccess(res, result);
};

const logout = (req, res) => {
  return sendSuccess(res, { message: 'Logged out successfully' });
};

export { register, login, logout };