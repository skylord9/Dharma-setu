import { postsRepo, activityRepo } from '../repositories/index.js';
import { NotFoundError, AuthorizationError, ValidationError } from '../middleware/responseHandler.js';
import { moderationService } from './moderationService.js';

export const postService = {
    async getPosts() {
        return postsRepo.getAll();
    },

    async createPost({ caption, imageUrl, videoUrl, mediaType, category, tags }, user) {
        if (!caption || typeof caption !== 'string' || caption.trim().length === 0) {
            throw new ValidationError('Caption or inquiry text is required');
        }

        // Content moderation guardrail (ensures discussions and questions are respectful)
        moderationService.assertClean(caption, 'post');

        const resolvedMediaType = mediaType || (videoUrl ? 'video' : (imageUrl ? 'image' : 'text'));

        const draft = {
            userId: user.id,
            userName: user.name,
            userAvatar: user.avatarUrl || null,
            imageUrl: imageUrl || '',
            videoUrl: videoUrl || '',
            mediaType: resolvedMediaType,
            caption: caption.trim(),
            category: category || 'darshan',
            tags: Array.isArray(tags) ? tags.map(t => String(t).trim().replace(/^#/, '')) : [],
            timestamp: new Date().toISOString(),
            likes: [],
            comments: [],
        };
        const persisted = await postsRepo.insert(draft);

        await activityRepo.insert({
            type: 'addition',
            message: `User '${user.name}' shared a spiritual ${resolvedMediaType}.`,
            userId: user.id,
            userName: user.name,
            timestamp: new Date().toISOString()
        });

        return persisted;
    },

    async likePost(postId, userId) {
        const result = await postsRepo.toggleLike(postId, userId);
        if (!result) {
            throw new NotFoundError('Post');
        }
        return result;
    },

    async addComment(postId, text, user) {
        if (!text || typeof text !== 'string' || text.trim().length === 0) {
            throw new ValidationError('Comment or reply cannot be empty');
        }

        // Moderate comments to prevent harassment and promote constructive answers
        moderationService.assertClean(text, 'comment');

        const comment = await postsRepo.addComment(postId, {
            userId: user.id,
            userName: user.name,
            userAvatar: user.avatarUrl || null,
            text: text.trim()
        });

        if (!comment) {
            throw new NotFoundError('Post');
        }

        return comment;
    },

    async deletePost(postId, user) {
        const isAdmin = user.role === 'admin';
        const deleted = await postsRepo.delete(postId, user.id, isAdmin);
        if (!deleted) {
            throw new NotFoundError('Post or unauthorized deletion');
        }
        return true;
    }
};
