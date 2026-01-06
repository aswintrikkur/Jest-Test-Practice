const User = require('../models/User');
const { generateToken } = require('../utils/generateToken');

// very small email regex for basic validation
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * POST /api/auth/register
 * Register a new user
 * Body: { name, email, password }
 */
exports.register = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Name, email, and password are required' });
        }

        if (!EMAIL_RE.test(email)) {
            return res.status(400).json({ message: 'Invalid email format' });
        }

        // Check if user already exists
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(409).json({ message: 'User already exists' });
        }

        // Create new user. Password will be hashed by the model pre-save hook.
        const user = await User.create({ name, email, password });

        const token = generateToken(user._id);

        res.status(201).json({
            message: 'User registered successfully',
            user: user.toJSON(),
            token,
        });
    } catch (error) {
        // Handle duplicate key errors that might arise concurrently
        if (error && error.code === 11000) {
            return res.status(409).json({ message: 'User already exists' });
        }
        next(error);
    }
};

/**
 * POST /api/auth/login
 * Log in a user and return a token
 * Body: { email, password }
 */
exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }

        const user = await User.findOne({ email }).select('+password');
        if (!user) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const token = generateToken(user._id);

        res.status(200).json({
            message: 'Login successful',
            user: user.toJSON(),
            token,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * POST /api/auth/logout
 * Log out a user (clear token on client side)
 */
exports.logout = async (req, res, next) => {
    try {
        res.status(200).json({ message: 'Logout successful' });
    } catch (error) {
        next(error);
    }
};
