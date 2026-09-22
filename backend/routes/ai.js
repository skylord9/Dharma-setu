import express from 'express';
import joi from 'joi';
import rateLimit from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import { validateRequest } from '../middleware/validator.js';
import logger from '../logger.js';
import { authenticate } from '../middleware/auth.js';
import { aiService } from '../services/aiService.js';

const router = express.Router();

router.use(express.json({ limit: '128kb' }));

const getClientIp = (req) => {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || 'unknown-ip';
};

const getRequesterKey = (req) => {
  if (req.requester?.userId) {
    return `user:${req.requester.userId}`;
  }
  if (req.requester?.sessionId) {
    return `session:${req.requester.sessionId}`;
  }
  return `ip:${req.requester?.ip || getClientIp(req)}`;
};

router.use((req, _res, next) => {
  const sessionId = req.headers['x-ai-session-id'] || req.headers['x-session-id'];
  const authHeader = req.headers.authorization;

  let userId = null;
  let role = 'guest';

  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    if (token && process.env.JWT_SECRET) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        userId = decoded?.id || decoded?.userId || null;
        role = decoded?.role || 'user';
      } catch {
        // Stay guest
      }
    }
  }

  req.requester = {
    userId,
    role,
    sessionId: typeof sessionId === 'string' ? sessionId.slice(0, 200) : null,
    ip: getClientIp(req),
  };

  next();
});

const aiGenerateLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 60,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  keyGenerator: (req) => getRequesterKey(req),
  message: { error: 'Too many AI generate requests. Please try again shortly.' },
});

const aiStreamLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  keyGenerator: (req) => getRequesterKey(req),
  message: { error: 'Too many AI streaming requests. Please wait and try again.' },
});

// A generic endpoint for non-streaming content generation
router.post('/generate', authenticate, aiGenerateLimiter, async (req, res, next) => {
  try {
    const text = await aiService.generateContent(req.body, req.requester);
    return res.json({ text });
  } catch (error) {
    next(error);
  }
});

// An endpoint for streaming content generation
router.post('/stream', authenticate, aiStreamLimiter, async (req, res, next) => {
  try {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Transfer-Encoding', 'chunked');

    await aiService.streamContent(
      req.body,
      req.requester,
      (chunk) => {
        res.write(chunk);
      },
      () => {
        res.end();
      },
      (error) => {
        if (!res.headersSent) {
          next(error);
        } else {
          res.end();
        }
      }
    );
  } catch (error) {
    next(error);
  }
});

export default router;