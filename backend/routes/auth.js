import express from 'express';
import joi from 'joi';
import rateLimit from 'express-rate-limit';
import { authService } from '../services/authService.js';
import { standardResponse, errorResponse } from '../middleware/responseHandler.js';
import { validateRequest } from '../middleware/validator.js';
import { authenticate } from '../routes/middleware/auth.js';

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
        const result = await authService.registerUser(req.body);
        return standardResponse(res, 201, result, 'User registered successfully');
    } catch (error) {
        next(error);
    }
});

// Login user
router.post('/login', authLimiter, validateRequest(loginSchema), async (req, res, next) => {
    try {
        const result = await authService.loginUser(req.body);
        return standardResponse(res, 200, result, 'Login successful');
    } catch (error) {
        next(error);
    }
});

// Google Sign-In
const googleSchema = joi.object({
    credential: joi.string().required()
});

router.post('/google', authLimiter, validateRequest(googleSchema), async (req, res, next) => {
    try {
        const result = await authService.loginGoogle(req.body);
        return standardResponse(res, 200, result, 'Login successful');
    } catch (error) {
        next(error);
    }
});

// Verify token
router.get('/verify', async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        const result = await authService.verifyToken(token);
        return standardResponse(res, 200, result, 'Token verified');
    } catch (error) {
        if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
            return errorResponse(res, 401, 'Invalid or expired token');
        }
        next(error);
    }
});

// Refresh token — SECURITY: now returns a rotated refresh token too
router.post('/refresh', async (req, res, next) => {
    try {
        const { refreshToken } = req.body;
        const result = await authService.refreshToken(refreshToken);
        return standardResponse(res, 200, result, 'Token refreshed');
    } catch (error) {
        if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
            return errorResponse(res, 401, 'Invalid or expired refresh token');
        }
        next(error);
    }
});

// Logout — SECURITY: Revoke token session
router.post('/logout', authenticate, async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        const result = await authService.logout(token);
        return standardResponse(res, 200, result, 'Logged out successfully');
    } catch (error) {
        next(error);
    }
});

// --- Password Reset Flow ---

const forgotPasswordSchema = joi.object({
    email: joi.string().email().required()
});

const resetPasswordSchema = joi.object({
    token: joi.string().required(),
    newPassword: joi.string().min(8).required()
});

const changePasswordSchema = joi.object({
    currentPassword: joi.string().required(),
    newPassword: joi.string().min(8).required()
});

// Request password reset — sends a reset token (emailed in production)
router.post('/forgot-password', authLimiter, validateRequest(forgotPasswordSchema), async (req, res, next) => {
    try {
        const result = await authService.requestPasswordReset(req.body.email);
        return standardResponse(res, 200, result);
    } catch (error) {
        next(error);
    }
});

// Reset password using the token from the email
router.post('/reset-password', authLimiter, validateRequest(resetPasswordSchema), async (req, res, next) => {
    try {
        const result = await authService.resetPassword(req.body.token, req.body.newPassword);
        return standardResponse(res, 200, result);
    } catch (error) {
        next(error);
    }
});

// Change password (authenticated users)
router.post('/change-password', authenticate, authLimiter, validateRequest(changePasswordSchema), async (req, res, next) => {
    try {
        const result = await authService.changePassword(req.user.id, req.body.currentPassword, req.body.newPassword);
        return standardResponse(res, 200, result);
    } catch (error) {
        next(error);
    }
});

// --- Multi-Factor Authentication (MFA) Routes ---

// Request MFA Setup (authenticated)
router.post('/mfa/enable', authenticate, async (req, res, next) => {
    try {
        const result = await authService.requestMfaEnable(req.user.id);
        return standardResponse(res, 200, result, 'MFA setup secret generated');
    } catch (error) {
        next(error);
    }
});

// Confirm MFA Setup (authenticated)
const confirmMfaSchema = joi.object({
    secret: joi.string().required(),
    code: joi.string().length(6).required()
});

router.post('/mfa/confirm', authenticate, validateRequest(confirmMfaSchema), async (req, res, next) => {
    try {
        const result = await authService.confirmMfaEnable(req.user.id, req.body);
        return standardResponse(res, 200, result, 'MFA enabled successfully');
    } catch (error) {
        next(error);
    }
});

// Verify MFA Code during Login (public)
const loginVerifySchema = joi.object({
    tempToken: joi.string().required(),
    code: joi.string().length(6).required()
});

router.post('/mfa/login-verify', authLimiter, validateRequest(loginVerifySchema), async (req, res, next) => {
    try {
        const result = await authService.verifyMfaLogin(req.body);
        return standardResponse(res, 200, result, 'MFA verification successful');
    } catch (error) {
        next(error);
    }
});

export default router;