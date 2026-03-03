import { UserModel } from '../models/User.js';
import { generateToken } from '../config/jwt.js';
import { AppError } from '../middlewares/errorHandler.js';
import { v4 as uuidv4 } from 'uuid';

/**
 * Authentication controller
 */
export class AuthController {
  /**
   * Register a new user
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  static async register(req, res) {
    try {
      const { name, email, password, role } = req.body;

      // Validation
      if (!name || !email || !password || !role) {
        throw new AppError(400, 'Missing required fields');
      }

      // Validate role
      if (!['worker', 'provider', 'admin'].includes(role)) {
        throw new AppError(400, 'Invalid role');
      }

      // Check if user already exists
      const existingUser = await UserModel.getByEmail(email);
      if (existingUser) {
        throw new AppError(400, 'Email already registered');
      }

      // Validate password length
      if (password.length < 6) {
        throw new AppError(400, 'Password must be at least 6 characters');
      }

      // Create user in MongoDB
      const user = await UserModel.create({
        id: uuidv4(),
        name,
        email,
        password,
        role
      });

      // Generate JWT token
      const token = generateToken({
        userId: user.id,
        email: user.email,
        role: user.role
      });

      res.status(201).json({
        success: true,
        data: {
          user,
          token
        }
      });
    } catch (error) {
      console.error('register error', error);
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ success: false, error: error.message });
      } else {
        const msg = error?.message || 'Registration failed';
        res.status(500).json({ success: false, error: msg });
      }
    }
  }

  /**
   * Login user
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  static async login(req, res) {
    try {
      const { email, password } = req.body;

      // Validation
      if (!email || !password) {
        throw new AppError(400, 'Email and password required');
      }

      // Verify credentials against MongoDB
      const user = await UserModel.verifyPassword(email, password);
      if (!user) {
        throw new AppError(401, 'Invalid credentials');
      }

      // Generate JWT token
      const token = generateToken({
        userId: user.id,
        email: user.email,
        role: user.role
      });

      res.json({
        success: true,
        data: {
          user,
          token
        }
      });
    } catch (error) {
      console.error('login error', error);
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ success: false, error: error.message });
      } else {
        const msg = error?.message || 'Login failed';
        res.status(500).json({ success: false, error: msg });
      }
    }
  }

  /**
   * Get current user
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  static async getCurrentUser(req, res) {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        throw new AppError(401, 'Unauthorized');
      }

      const user = await UserModel.getById(userId);
      if (!user) {
        throw new AppError(404, 'User not found');
      }

      res.json({
        success: true,
        data: user
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ success: false, error: error.message });
      } else {
        res.status(500).json({ success: false, error: 'Failed to fetch user' });
      }
    }
  }
}
