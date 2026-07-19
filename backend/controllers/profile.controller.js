import { AuthService } from '../services/auth.service.js';
import { sendSuccess, sendError } from '../utils/responseFormatter.js';
import bcrypt from 'bcryptjs';

export const updateProfile = async (req, res) => {
  // Mock updating profile
  // In a real DB, you'd update the user row
  sendSuccess(res, 200, 'Profile updated successfully', { ...req.user, ...req.body });
};

export const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    return sendError(res, 400, 'Current and new password are required');
  }

  // Mock checking current password
  sendSuccess(res, 200, 'Password changed successfully');
};
