import express from 'express';
import joi from 'joi';
import { postService } from '../services/postService.js';
import { authenticate } from './middleware/auth.js';
import { standardResponse } from '../middleware/responseHandler.js';
import { validateRequest } from '../middleware/validator.js';

const router = express.Router();

const createPostSchema = joi.object({
    caption: joi.string().trim().min(1).max(2000).required(),
    imageUrl: joi.string().uri().allow('', null),
});

const postIdSchema = joi.object({
    postId: joi.number().integer().required()
});

// GET all posts (sorted by newest first)
router.get('/', async (req, res, next) => {
    try {
        const posts = await postService.getPosts();
        return standardResponse(res, 200, posts);
    } catch (error) {
        next(error);
    }
});

// POST create a new post
router.post('/', authenticate, validateRequest(createPostSchema), async (req, res, next) => {
    try {
        const persisted = await postService.createPost(req.body, req.user);
        return standardResponse(res, 201, persisted, 'Post created successfully!');
    } catch (error) {
        next(error);
    }
});

// POST toggle like on a post
router.post('/:postId/like', authenticate, validateRequest(postIdSchema, 'params'), async (req, res, next) => {
    const postId = Number(req.params.postId);
    try {
        const result = await postService.likePost(postId, req.user.id);
        return standardResponse(res, 200, null, result.liked ? 'Post liked' : 'Post unliked');
    } catch (error) {
        next(error);
    }
});

export default router;
