import { postsRepo, activityRepo } from '../repositories/index.js';
import { NotFoundError } from '../middleware/responseHandler.js';

export const postService = {
    async getPosts() {
        return postsRepo.getAll();
    },

    async createPost({ caption, imageUrl }, user) {
        const draft = {
            userId: user.id,
            userName: user.name,
            imageUrl: imageUrl || '',
            caption,
            timestamp: new Date().toISOString(),
            likes: [],
            comments: [],
        };
        const persisted = await postsRepo.insert(draft);

        await activityRepo.insert({
            type: 'addition',
            message: `User '${user.name}' created a new post.`,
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
};
