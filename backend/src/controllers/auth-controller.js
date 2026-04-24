import { registerUser, loginUser } from '../services/auth-service.js';
import { sendSuccess, sendError } from '../utils/response-utils.js';

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const register = async (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    return sendError(res, 400, 'username, email, and password are required');
  }
  if (!isValidEmail(email)) {
    return sendError(res, 400, 'Invalid email format');
  }
  if (password.length < 6) {
    return sendError(res, 400, 'Password must be at least 6 characters');
  }
  try {
    const result = await registerUser({ username, email, password });
    return sendSuccess(res, result, 201);
  } catch (err) {
    return sendError(res, 400, err.message);
  }
};

const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return sendError(res, 400, 'email and password are required');
  }
  try {
    const result = await loginUser({ email, password });
    return sendSuccess(res, result, 200);
  } catch (err) {
    return sendError(res, 401, err.message);
  }
};

const logout = (req, res) => {
  return sendSuccess(res, { message: 'Logged out successfully' });
};

export { register, login, logout };