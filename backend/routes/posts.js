import express from 'express';
import joi from 'joi';
import { postService } from '../services/postService.js';
import { authenticate } from './middleware/auth.js';
import { standardResponse } from '../middleware/responseHandler.js';
import { validateRequest } from '../middleware/validator.js';

const router = express.Router();

const createPostSchema = joi.object({
    caption: joi.string().trim().min(1).max(2000).required(),
    imageUrl: joi.string().allow('', null).optional(),
    videoUrl: joi.string().allow('', null).optional(),
    mediaType: joi.string().valid('image', 'video', 'text').optional(),
    category: joi.string().valid('darshan', 'discussion', 'question', 'bhakti', 'reels').optional(),
    tags: joi.array().items(joi.string().trim()).optional()
});

const createCommentSchema = joi.object({
    text: joi.string().trim().min(1).max(1000).required()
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

// POST create a new post / reel / question
router.post('/', authenticate, validateRequest(createPostSchema), async (req, res, next) => {
    try {
        const persisted = await postService.createPost(req.body, req.user);
        return standardResponse(res, 201, persisted, 'Shared with the community!');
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

// POST add a comment / answer to a post or question
router.post('/:postId/comments', authenticate, validateRequest(postIdSchema, 'params'), validateRequest(createCommentSchema), async (req, res, next) => {
    const postId = Number(req.params.postId);
    try {
        const comment = await postService.addComment(postId, req.body.text, req.user);
        return standardResponse(res, 201, comment, 'Comment added');
    } catch (error) {
        next(error);
    }
});

// DELETE a post (author or admin)
router.delete('/:postId', authenticate, validateRequest(postIdSchema, 'params'), async (req, res, next) => {
    const postId = Number(req.params.postId);
    try {
        await postService.deletePost(postId, req.user);
        return standardResponse(res, 200, null, 'Post deleted');
    } catch (error) {
        next(error);
    }
});

export default router;
