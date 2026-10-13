
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import { usersRepo } from '../repositories/index.js';
import { mfaService } from './mfaService.js';
import logger from '../logger.js';
import {
    AuthenticationError,
    AuthorizationError,
    ConflictError,
    ValidationError,
    AppError,
} from '../middleware/responseHandler.js';

// SECURITY: Explicit algorithm prevents algorithm confusion attacks (e.g. 'none', RS256 key confusion).
const JWT_ALGORITHM = 'HS256';
const JWT_SIGN_OPTIONS = { algorithm: JWT_ALGORITHM };
const JWT_VERIFY_OPTIONS = { algorithms: [JWT_ALGORITHM] };

// --- Token Blocklist (in-memory; replace with Redis for multi-instance deployments) ---
// Stores JTI (JWT ID) values of revoked tokens until they naturally expire.
const tokenBlocklist = new Map(); // jti -> expiresAt (timestamp)

// Clean expired entries every 15 minutes to prevent memory growth
setInterval(() => {
    const now = Date.now();
    for (const [jti, expiresAt] of tokenBlocklist) {
        if (now > expiresAt) tokenBlocklist.delete(jti);
    }
}, 15 * 60 * 1000).unref();

export const isTokenRevoked = (jti) => tokenBlocklist.has(jti);

export const revokeToken = (jti, expiresInMs) => {
    tokenBlocklist.set(jti, Date.now() + expiresInMs);
};

// --- Password Reset Token Store (in-memory; replace with DB/Redis for production) ---
// Maps token hash -> { userId, expiresAt }
const resetTokenStore = new Map();

// Clean expired reset tokens every 10 minutes
setInterval(() => {
    const now = Date.now();
    for (const [hash, entry] of resetTokenStore) {
        if (now > entry.expiresAt) resetTokenStore.delete(hash);
    }
}, 10 * 60 * 1000).unref();

const getJwtSecret = () => {
    return process.env.JWT_SECRET || (process.env.NODE_ENV === 'test' ? 'ci-test-secret-32-chars-minimum-ok' : null);
};

const getJwtRefreshSecret = () => {
    return process.env.JWT_REFRESH_SECRET || (process.env.NODE_ENV === 'test' ? 'ci-refresh-secret-32-chars-minimum' : null);
};

/**
 * Generate a JWT access token (short-lived, 15 min).
 */
const signAccessToken = (user) => {
    const secret = getJwtSecret();
    if (!secret) {
        throw new AppError(500, 'JWT_SECRET is not defined in environment variables');
    }
    return jwt.sign(
        { id: user.id, email: user.email, role: user.role, jti: crypto.randomUUID() },
        secret,
        { ...JWT_SIGN_OPTIONS, expiresIn: '15m' }
    );
};

/**
 * Generate a JWT refresh token (long-lived, 7 days).
 * Includes a unique JTI for rotation/revocation tracking.
 * Returns null if JWT_REFRESH_SECRET is not configured.
 */
const signRefreshToken = (user) => {
    const refreshSecret = getJwtRefreshSecret();
    if (!refreshSecret) return null;
    return jwt.sign(
        { id: user.id, jti: crypto.randomUUID() },
        refreshSecret,
        { ...JWT_SIGN_OPTIONS, expiresIn: '7d' }
    );
};

/**
 * Generate a short-lived temporary token for MFA verification (5 min).
 */
const signMfaTempToken = (user) => {
    const secret = getJwtSecret();
    if (!secret) {
        throw new AppError(500, 'JWT_SECRET is not defined in environment variables');
    }
    return jwt.sign(
        { id: user.id, mfaTemp: true, jti: crypto.randomUUID() },
        secret,
        { ...JWT_SIGN_OPTIONS, expiresIn: '5m' }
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
        const secret = getJwtSecret();
        if (!secret) {
            throw new AppError(500, 'JWT_SECRET is not defined in environment variables');
        }

        let decoded;
        try {
            decoded = jwt.verify(tempToken, secret, JWT_VERIFY_OPTIONS);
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

        const secret = getJwtSecret();
        if (!secret) {
            throw new AppError(500, 'JWT_SECRET is not defined in environment variables');
        }

        const decoded = jwt.verify(token, secret, JWT_VERIFY_OPTIONS);

        // SECURITY: Check if this token has been revoked
        if (decoded.jti && isTokenRevoked(decoded.jti)) {
            throw new AuthenticationError('Token has been revoked');
        }

        const user = await usersRepo.findById(decoded.id);

        if (!user) {
            throw new AuthenticationError('User not found');
        }

        return { user: { ...user, token } };
    },

    /**
     * Refresh token rotation: issues a new access + refresh token pair
     * and revokes the old refresh token to prevent reuse.
     */
    async refreshToken(refreshToken) {
        if (!refreshToken) {
            throw new AuthenticationError('Refresh token required');
        }

        const refreshSecret = getJwtRefreshSecret();
        if (!refreshSecret) {
            throw new AppError(500, 'JWT_REFRESH_SECRET is not defined in environment variables');
        }

        const decoded = jwt.verify(refreshToken, refreshSecret, JWT_VERIFY_OPTIONS);

        // SECURITY: Check if this refresh token has already been used (replay attack)
        if (decoded.jti && isTokenRevoked(decoded.jti)) {
            logger.warn({ userId: decoded.id, jti: decoded.jti }, 'Refresh token reuse detected — possible token theft');
            throw new AuthenticationError('Refresh token has been revoked. Please log in again.');
        }

        const user = await usersRepo.findById(decoded.id);

        if (!user) {
            throw new AuthenticationError('User not found');
        }

        // SECURITY: Revoke the old refresh token (rotation)
        if (decoded.jti) {
            revokeToken(decoded.jti, 7 * 24 * 60 * 60 * 1000); // 7 days
        }

        const token = signAccessToken(user);
        const newRefreshToken = signRefreshToken(user);
        return { token, refreshToken: newRefreshToken };
    },

    // ------------------------------------------------------------------
    // PASSWORD RESET FLOW
    // ------------------------------------------------------------------

    /**
     * Generates a time-limited, single-use password reset token.
     * In production, this token should be emailed to the user.
     * Returns the token for now (for development/testing).
     */
    async requestPasswordReset(email) {
        const normalisedEmail = String(email).trim().toLowerCase();
        const user = await usersRepo.findByEmail(normalisedEmail);

        // SECURITY: Always return success to prevent user enumeration.
        // Even if the email doesn't exist, we don't reveal that.
        if (!user) {
            logger.info({ email: normalisedEmail }, 'Password reset requested for non-existent email');
            return { message: 'If an account with that email exists, a password reset link has been sent.' };
        }

        // Google-only accounts can't reset passwords
        if (!user.password && user.authProvider === 'google') {
            return { message: 'If an account with that email exists, a password reset link has been sent.' };
        }

        // Generate a secure random token
        const rawToken = crypto.randomBytes(32).toString('hex');
        const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

        // Store the hashed token with a 1-hour expiry
        resetTokenStore.set(tokenHash, {
            userId: user.id,
            expiresAt: Date.now() + 60 * 60 * 1000, // 1 hour
        });

        // TODO: In production, send this token via email instead of returning it.
        // Example: await emailService.sendPasswordReset(user.email, rawToken);
        logger.info({ userId: user.id }, 'Password reset token generated');

        // In development, return the token for testing. In production, never return it.
        const isProduction = process.env.NODE_ENV === 'production';
        const response = { message: 'If an account with that email exists, a password reset link has been sent.' };
        if (!isProduction) {
            response._devToken = rawToken; // Only for development/testing
        }
        return response;
    },

    /**
     * Resets the user's password using a valid reset token.
     * The token is single-use and immediately invalidated after use.
     */
    async resetPassword(token, newPassword) {
        if (!token || !newPassword) {
            throw new ValidationError('Reset token and new password are required');
        }

        if (newPassword.length < 8) {
            throw new ValidationError('Password must be at least 8 characters');
        }

        const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
        const entry = resetTokenStore.get(tokenHash);

        if (!entry) {
            throw new AuthenticationError('Invalid or expired reset token');
        }

        if (Date.now() > entry.expiresAt) {
            resetTokenStore.delete(tokenHash);
            throw new AuthenticationError('Reset token has expired. Please request a new one.');
        }

        const user = await usersRepo.findById(entry.userId);
        if (!user) {
            resetTokenStore.delete(tokenHash);
            throw new AuthenticationError('User not found');
        }

        // Hash the new password and update
        const hashedPassword = await bcrypt.hash(newPassword, 12);
        await usersRepo.update(user.id, {
            password: hashedPassword,
            passwordChangedAt: new Date().toISOString()
        });

        // SECURITY: Invalidate the reset token (single-use)
        resetTokenStore.delete(tokenHash);

        logger.info({ userId: user.id }, 'Password reset successfully');

        return { message: 'Password has been reset successfully. Please log in with your new password.' };
    },

    /**
     * Changes the password for an authenticated user.
     * Requires the current password for verification.
     */
    async changePassword(userId, currentPassword, newPassword) {
        if (!currentPassword || !newPassword) {
            throw new ValidationError('Current password and new password are required');
        }

        if (newPassword.length < 8) {
            throw new ValidationError('New password must be at least 8 characters');
        }

        const user = await usersRepo.findById(userId);
        if (!user) {
            throw new AppError(404, 'User not found');
        }

        const userWithPassword = await usersRepo.findByEmailWithPassword(user.email);
        if (!userWithPassword || !userWithPassword.password) {
            throw new ValidationError('Password change is not available for this account type');
        }

        const isValid = await bcrypt.compare(currentPassword, userWithPassword.password);
        if (!isValid) {
            throw new AuthenticationError('Current password is incorrect');
        }

        const hashedPassword = await bcrypt.hash(newPassword, 12);
        await usersRepo.update(userId, {
            password: hashedPassword,
            passwordChangedAt: new Date().toISOString()
        });

        logger.info({ userId }, 'Password changed successfully');

        return { message: 'Password changed successfully. Please log in again with your new password.' };
    },

    // ------------------------------------------------------------------
    // MFA
    // ------------------------------------------------------------------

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
    },

    /**
     * Logout: revokes the access token (using its JTI) to invalidate the session immediately.
     */
    async logout(token) {
        if (!token) return { message: 'Logged out successfully' };
        try {
            const decoded = jwt.decode(token);
            if (decoded && decoded.jti) {
                const remainingMs = decoded.exp ? Math.max((decoded.exp * 1000) - Date.now(), 60000) : 15 * 60 * 1000;
                revokeToken(decoded.jti, remainingMs);
                logger.info({ jti: decoded.jti, userId: decoded.id }, 'Token revoked on logout');
            }
        } catch (err) {
            logger.warn({ err: err.message }, 'Failed to parse token on logout');
        }
        return { message: 'Logged out successfully' };
    }
};
