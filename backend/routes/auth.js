import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import joi from 'joi';
import rateLimit from 'express-rate-limit';
import { OAuth2Client } from 'google-auth-library';
import { usersRepo } from '../repositories/index.js';
import { standardResponse, errorResponse } from '../middleware/responseHandler.js';
import { validateRequest } from '../middleware/validator.js';

const router = express.Router();

// Stricter limit on credential-handling endpoints to mitigate brute-force.
// 10 attempts per 15 minutes per IP.
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    message: { success: false, error: 'Too many authentication attempts. Please try again in a few minutes.' },
});

const registerSchema = joi.object({
    name: joi.string().required(),
    email: joi.string().email().required(),
    password: joi.string().min(8).required(),
    phone: joi.string().allow('', null)
});

const loginSchema = joi.object({
    email: joi.string().email().required(),
    password: joi.string().required()
});

// Register a new user
router.post('/register', authLimiter, validateRequest(registerSchema), async (req, res, next) => {
    try {
        const { name, email, password, phone } = req.body;
        const normalisedEmail = String(email).trim().toLowerCase();

        const existingUser = await usersRepo.findByEmail(normalisedEmail);

        if (existingUser) {
            return errorResponse(res, 409, 'An account with this email already exists. Please log in.');
        }

        const hashedPassword = await bcrypt.hash(password, 12);
        const newUser = {
            name: String(name).trim(),
            email: normalisedEmail,
            password: hashedPassword,
            phone: phone || '',
            role: 'user',
            createdAt: new Date().toISOString()
        };

        const insertedUser = await usersRepo.insert({ id: Date.now(), ...newUser });

        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET is not defined in environment variables');
        }

        const token = jwt.sign(
            { id: insertedUser.id, email: insertedUser.email, role: insertedUser.role },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        const { password: _, ...userWithoutPassword } = insertedUser;
        return standardResponse(res, 201, { user: userWithoutPassword, token }, 'User registered successfully');
    } catch (error) {
        next(error);
    }
});

// Login user
router.post('/login', authLimiter, validateRequest(loginSchema), async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const normalisedEmail = String(email).trim().toLowerCase();

        const user = await usersRepo.findByEmail(normalisedEmail);

        if (!user || !user.password) {
            return errorResponse(res, 401, 'Invalid credentials');
        }

        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
            return errorResponse(res, 401, 'Invalid credentials');
        }

        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET is not defined in environment variables');
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        const { password: _, ...userWithoutPassword } = user;
        return standardResponse(res, 200, { user: userWithoutPassword, token }, 'Login successful');
    } catch (error) {
        next(error);
    }
});

// Google Sign-In
const googleSchema = joi.object({
    credential: joi.string().required(),
    mock: joi.boolean().optional(),
    name: joi.string().when('mock', { is: true, then: joi.required() }),
    email: joi.string().email().when('mock', { is: true, then: joi.required() })
});

router.post('/google', authLimiter, validateRequest(googleSchema), async (req, res, next) => {
    try {
        const { credential, mock, name: mockName, email: mockEmail } = req.body;
        let payload;

        if (mock && credential === 'mock_google_credential') {
            // Mock mode for local development only - NEVER allow in production
            if (process.env.NODE_ENV === 'production') {
                return errorResponse(res, 403, 'Mock authentication is disabled in production.');
            }
            payload = { email: mockEmail, name: mockName, picture: '' };
        } else {
            const clientId = process.env.GOOGLE_CLIENT_ID;
            if (!clientId || clientId === 'your_google_client_id_here') {
                return errorResponse(res, 500, 'Google Sign-In is not configured on the server.');
            }

            const client = new OAuth2Client(clientId);
            try {
                const ticket = await client.verifyIdToken({
                    idToken: credential,
                    audience: clientId,
                });
                payload = ticket.getPayload();
            } catch (err) {
                return errorResponse(res, 401, 'Invalid Google credential');
            }
        }

        if (!payload || !payload.email) {
            return errorResponse(res, 401, 'Invalid Google credential');
        }

        const normalisedEmail = String(payload.email).trim().toLowerCase();

        // Find or create user
        let user = await usersRepo.findByEmail(normalisedEmail);

        if (!user) {
            // Create new user from Google profile
            const newUser = {
                name: payload.name || normalisedEmail.split('@')[0],
                email: normalisedEmail,
                password: '',
                phone: '',
                role: 'user',
                avatarUrl: payload.picture || '',
                createdAt: new Date().toISOString(),
                authProvider: 'google'
            };
            user = await usersRepo.insert({ id: Date.now(), ...newUser });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET is not defined in environment variables');
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        const { password: _, ...userWithoutPassword } = user;
        return standardResponse(res, 200, { user: userWithoutPassword, token }, 'Login successful');
    } catch (error) {
        next(error);
    }
});

// Verify token
router.get('/verify', async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];

        if (!token) {
            return errorResponse(res, 401, 'Access token required');
        }

        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET is not defined in environment variables');
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await usersRepo.findById(decoded.id);

        if (!user) {
            return errorResponse(res, 401, 'User not found');
        }

        const { password: _, ...userWithoutPassword } = user;
        return standardResponse(res, 200, { user: { ...userWithoutPassword, token } }, 'Token verified');
    } catch (error) {
        if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
            return errorResponse(res, 401, 'Invalid or expired token');
        }
        next(error);
    }
});

export default router;