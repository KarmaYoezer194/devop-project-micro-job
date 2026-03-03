import mongoose from 'mongoose';
import bcryptjs from 'bcryptjs';

/**
 * User schema for MongoDB
 */
const userSchema = new mongoose.Schema({
  _id: {
    type: String,
    default: () => new mongoose.Types.ObjectId().toString()
  },
  id: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['worker', 'provider', 'admin'],
    default: 'worker'
  },
  avatar: String,
  skills: [String],
  rating: {
    type: Number,
    default: 0
  },
  totalRatings: {
    type: Number,
    default: 0
  },
  bio: String,
  phone: String,
  location: String,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  try {
    const salt = await bcryptjs.genSalt(10);
    this.password = await bcryptjs.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare password
userSchema.methods.comparePassword = async function (password) {
  return await bcryptjs.compare(password, this.password);
};

const User = mongoose.model('User', userSchema);

/**
 * User model for database operations
 */
export class UserModel {
  /**
   * Create a new user
   * @param {{name: string, email: string, password: string, role: string, avatar?: string, skills?: string[], rating?: number, totalRatings?: number, bio?: string, phone?: string, location?: string, id: string}} user
   * @returns {Promise<import('../types/index.js').User>}
   */
  static async create(user) {
    try {
      const newUser = new User({
        id: user.id,
        name: user.name,
        email: user.email,
        password: user.password,
        role: user.role,
        avatar: user.avatar,
        skills: user.skills,
        rating: user.rating || 0,
        totalRatings: user.totalRatings || 0,
        bio: user.bio,
        phone: user.phone,
        location: user.location
      });
      await newUser.save();
      return this.formatUser(newUser);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get user by ID
   * @param {string} id
   * @returns {Promise<import('../types/index.js').User | null>}
   */
  static async getById(id) {
    try {
      const user = await User.findOne({ id });
      if (!user) return null;
      return this.formatUser(user);
    } catch (error) {
      return null;
    }
  }

  /**
   * Get user by email
   * @param {string} email
   * @returns {Promise<import('../types/index.js').User | null>}
   */
  static async getByEmail(email) {
    try {
      const user = await User.findOne({ email });
      if (!user) return null;
      return this.formatUser(user);
    } catch (error) {
      return null;
    }
  }

  /**
   * Update user
   * @param {string} id
   * @param {Partial<import('../types/index.js').User>} updates
   * @returns {Promise<import('../types/index.js').User>}
   */
  static async update(id, updates) {
    try {
      const updateData = {
        ...updates,
        updatedAt: new Date()
      };
      
      const user = await User.findOneAndUpdate(
        { id },
        updateData,
        { new: true }
      );
      
      if (!user) throw new Error('User not found');
      return this.formatUser(user);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update user rating
   * @param {string} id
   * @param {number} rating
   * @param {number} totalRatings
   * @returns {Promise<void>}
   */
  static async updateRating(id, rating, totalRatings) {
    try {
      await User.findOneAndUpdate(
        { id },
        {
          rating,
          totalRatings,
          updatedAt: new Date()
        }
      );
    } catch (error) {
      throw error;
    }
  }

  /**
   * Delete user
   * @param {string} id
   * @returns {Promise<void>}
   */
  static async delete(id) {
    try {
      await User.deleteOne({ id });
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get all users
   * @returns {Promise<import('../types/index.js').User[]>}
   */
  static async getAll() {
    try {
      const users = await User.find();
      return users.map(u => this.formatUser(u));
    } catch (error) {
      return [];
    }
  }

  /**
   * Get users by role
   * @param {string} role
   * @returns {Promise<import('../types/index.js').User[]>}
   */
  static async getByRole(role) {
    try {
      const users = await User.find({ role });
      return users.map(u => this.formatUser(u));
    } catch (error) {
      return [];
    }
  }

  /**
   * Search users
   * @param {string} query
   * @returns {Promise<import('../types/index.js').User[]>}
   */
  static async search(query) {
    try {
      const users = await User.find({
        $or: [
          { name: { $regex: query, $options: 'i' } },
          { email: { $regex: query, $options: 'i' } }
        ]
      });
      return users.map(u => this.formatUser(u));
    } catch (error) {
      return [];
    }
  }

  /**
   * Format user data from database
   * @private
   */
  static formatUser(data) {
    return {
      id: data.id,
      name: data.name,
      email: data.email,
      role: data.role,
      avatar: data.avatar,
      skills: data.skills,
      rating: data.rating,
      totalRatings: data.totalRatings,
      bio: data.bio,
      phone: data.phone,
      location: data.location,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt
    };
  }

  /**
   * Verify password
   * @param {string} email
   * @param {string} password
   * @returns {Promise<import('../types/index.js').User | null>}
   */
  static async verifyPassword(email, password) {
    try {
      const user = await User.findOne({ email });
      if (!user) return null;
      
      const isMatch = await user.comparePassword(password);
      if (!isMatch) return null;
      
      return this.formatUser(user);
    } catch (error) {
      return null;
    }
  }
}
