
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import { usersRepo } from '../repositories/index.js';
import { mfaService } from './mfaService.js';
import {
    AuthenticationError,
    AuthorizationError,
    ConflictError,
    AppError,
} from '../middleware/responseHandler.js';

/**
 * Generate a JWT access token (short-lived, 15 min).
 */
const signAccessToken = (user) => {
    if (!process.env.JWT_SECRET) {
        throw new AppError(500, 'JWT_SECRET is not defined in environment variables');
    }
    return jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '15m' }
    );
};

/**
 * Generate a JWT refresh token (long-lived, 7 days).
 * Returns null if JWT_REFRESH_SECRET is not configured.
 */
const signRefreshToken = (user) => {
    if (!process.env.JWT_REFRESH_SECRET) return null;
    return jwt.sign(
        { id: user.id },
        process.env.JWT_REFRESH_SECRET,
        { expiresIn: '7d' }
    );
};

/**
 * Generate a short-lived temporary token for MFA verification (5 min).
 */
const signMfaTempToken = (user) => {
    if (!process.env.JWT_SECRET) {
        throw new AppError(500, 'JWT_SECRET is not defined in environment variables');
    }
    return jwt.sign(
        { id: user.id, mfaTemp: true },
        process.env.JWT_SECRET,
        { expiresIn: '5m' }
    );
};

export const authService = {
    async registerUser({ name, email, password, phone }) {
        const normalisedEmail = String(email).trim().toLowerCase();
        const existingUser = await usersRepo.findByEmail(normalisedEmail);

        if (existingUser) {
            // Generic message to prevent user enumeration
            throw new ConflictError('Unable to create account. Please try logging in or use a different email.');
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

        const insertedUser = await usersRepo.insert(newUser);

        const token = signAccessToken(insertedUser);
        const refreshToken = signRefreshToken(insertedUser);

        return { user: insertedUser, token, refreshToken };
    },

    async loginUser({ email, password }) {
        const normalisedEmail = String(email).trim().toLowerCase();
        // Use WithPassword variant so we get the hash for bcrypt.compare
        const user = await usersRepo.findByEmailWithPassword(normalisedEmail);

        if (!user || !user.password) {
            throw new AuthenticationError('Invalid credentials');
        }

        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
            throw new AuthenticationError('Invalid credentials');
        }

        // If MFA is enabled, return a temporary verification token
        if (user.mfaEnabled) {
            const tempToken = signMfaTempToken(user);
            return { mfaRequired: true, tempToken };
        }

        const token = signAccessToken(user);
        const refreshToken = signRefreshToken(user);

        // Strip password before returning
        const { password: _, ...userWithoutPassword } = user;
        return { user: userWithoutPassword, token, refreshToken };
    },

    async verifyMfaLogin({ tempToken, code }) {
        if (!tempToken) {
            throw new AuthenticationError('MFA session token required');
        }
        if (!process.env.JWT_SECRET) {
            throw new AppError(500, 'JWT_SECRET is not defined in environment variables');
        }

        let decoded;
        try {
            decoded = jwt.verify(tempToken, process.env.JWT_SECRET);
        } catch {
            throw new AuthenticationError('MFA session expired or invalid');
        }

        if (!decoded.mfaTemp) {
            throw new AuthenticationError('Invalid MFA session');
        }

        const user = await usersRepo.findById(decoded.id);
        const userWithPassword = await usersRepo.findByEmailWithPassword(user.email);
        if (!user || !userWithPassword.mfaEnabled || !userWithPassword.mfaSecret) {
            throw new AuthenticationError('MFA is not enabled for this user');
        }

        const isValid = mfaService.verifyTotp(userWithPassword.mfaSecret, code);
        if (!isValid) {
            throw new AuthenticationError('Invalid authentication code');
        }

        const token = signAccessToken(user);
        const refreshToken = signRefreshToken(user);

        return { user, token, refreshToken };
    },

    async loginGoogle({ credential }) {
        const clientId = process.env.GOOGLE_CLIENT_ID;
        if (!clientId || clientId === 'your_google_client_id_here') {
            throw new AppError(500, 'Google Sign-In is not configured on the server.');
        }

        let payload;
        const client = new OAuth2Client(clientId);
        try {
            const ticket = await client.verifyIdToken({
                idToken: credential,
                audience: clientId,
            });
            payload = ticket.getPayload();
        } catch (err) {
            throw new AuthenticationError('Invalid Google credential');
        }

        if (!payload || !payload.email) {
            throw new AuthenticationError('Invalid Google credential');
        }

        const normalisedEmail = String(payload.email).trim().toLowerCase();
        let user = await usersRepo.findByEmail(normalisedEmail);

        if (!user) {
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
            user = await usersRepo.insert(newUser);
        }

        const token = signAccessToken(user);
        const refreshToken = signRefreshToken(user);

        return { user, token, refreshToken };
    },

    async verifyToken(token) {
        if (!token) {
            throw new AuthenticationError('Access token required');
        }

        if (!process.env.JWT_SECRET) {
            throw new AppError(500, 'JWT_SECRET is not defined in environment variables');
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await usersRepo.findById(decoded.id);

        if (!user) {
            throw new AuthenticationError('User not found');
        }

        return { user: { ...user, token } };
    },

    async refreshToken(refreshToken) {
        if (!refreshToken) {
            throw new AuthenticationError('Refresh token required');
        }

        if (!process.env.JWT_REFRESH_SECRET) {
            throw new AppError(500, 'JWT_REFRESH_SECRET is not defined in environment variables');
        }

        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
        const user = await usersRepo.findById(decoded.id);

        if (!user) {
            throw new AuthenticationError('User not found');
        }

        const token = signAccessToken(user);
        return { token };
    },

    async requestMfaEnable(userId) {
        const user = await usersRepo.findById(userId);
        if (!user) {
            throw new AppError(404, 'User not found');
        }
        
        const { secret, otpauthUrl } = mfaService.generateMfaSecret(user.email);
        return { secret, otpauthUrl };
    },

    async confirmMfaEnable(userId, { secret, code }) {
        const user = await usersRepo.findById(userId);
        if (!user) {
            throw new AppError(404, 'User not found');
        }

        const isValid = mfaService.verifyTotp(secret, code);
        if (!isValid) {
            throw new AuthenticationError('Invalid confirmation code. MFA setup failed.');
        }

        await usersRepo.update(user.id, {
            mfaSecret: secret,
            mfaEnabled: true
        });

        return { success: true };
    }
};
