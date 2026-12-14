import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { moderationService } from '../services/moderationService.js';
import { postService } from '../services/postService.js';
import { chatService } from '../services/chatService.js';
import { ValidationError } from '../middleware/responseHandler.js';

describe('Satsang Community & Content Moderation Tests', () => {
    it('Content Moderation: Allows reverent spiritual discussions, mantras, and questions', () => {
        const cleanTexts = [
            'ॐ नमः शिवाय! Har Har Mahadev to all devotees.',
            'What is the true difference between Bhakti and Jnana in the Bhagavad Gita?',
            'Sri Rama Jayam! Today we attended the temple abhishekam.',
            'Can someone explain the significance of morning Sandhyavandanam?'
        ];

        for (const text of cleanTexts) {
            assert.doesNotThrow(() => {
                moderationService.assertClean(text, 'post');
            });
        }
    });

    it('Content Moderation: Rejects abusive language, hate speech, and profanity', () => {
        const profaneTexts = [
            'This is pure bullshit and nonsense',
            'You are an idiot and a fool',
            'Get lost you asshole'
        ];

        for (const text of profaneTexts) {
            assert.throws(() => {
                moderationService.assertClean(text, 'chat');
            }, ValidationError);
        }
    });

    it('Post Service: Successfully creates post with videoUrl, category, and tags', async () => {
        const user = { id: 1, name: 'Acharya Ramanathan' };
        const newPost = await postService.createPost({
            caption: 'Divine evening Ganga Aarti in Varanasi 🪔🌊',
            videoUrl: 'https://example.com/ganga-aarti.mp4',
            mediaType: 'video',
            category: 'reels',
            tags: ['Varanasi', 'Ganga', 'Reels']
        }, user);

        assert.ok(newPost.id, 'Post should have an ID');
        assert.equal(newPost.mediaType, 'video');
        assert.equal(newPost.category, 'reels');
        assert.equal(newPost.videoUrl, 'https://example.com/ganga-aarti.mp4');
        assert.ok(Array.isArray(newPost.tags) && newPost.tags.includes('Varanasi'));
    });

    it('Post Service: Adding comment with moderation protection', async () => {
        const user = { id: 3, name: 'venkat' };
        const posts = await postService.getPosts();
        const firstPost = posts[0];
        assert.ok(firstPost, 'Should have at least one post');

        // Clean comment succeeds
        const comment = await postService.addComment(firstPost.id, 'Jai Shri Krishna! Deeply inspiring 🙏', user);
        assert.ok(comment.id, 'Comment should have an ID');
        assert.equal(comment.userName, 'venkat');

        // Profane comment gets rejected
        await assert.rejects(async () => {
            await postService.addComment(firstPost.id, 'This is pure spam and stupid idiot crap', user);
        }, ValidationError);
    });

    it('Chat Service: Create sacred circle and validate moderation', async () => {
        const user = { id: 1, name: 'Acharya' };

        // Clean circle
        const circle = await chatService.createRoom({
            name: 'Vedic Chanting & Stotra Circle',
            description: 'A sacred circle for seekers dedicated to reciting daily Vishnu Sahasranama and Rudram.',
            category: 'Devotion',
            icon: 'om',
            tags: ['Stotra', 'Vedas']
        }, user);

        assert.ok(circle.id, 'Circle should have an ID');
        assert.ok(circle.name.includes('Vedic Chanting'), 'Circle name should contain Vedic Chanting');

        // Profane circle rejected
        await assert.rejects(async () => {
            await chatService.createRoom({
                name: 'Idiot hate club',
                description: 'Just trolling everyone here with nonsense',
                category: 'General'
            }, user);
        }, ValidationError);
    });

    it('Chat Service: Sacred reactions toggle correctly', async () => {
        const room = await chatService.createRoom({ name: 'Reaction test circle', description: 'A circle for verifying reactions.' }, { id: 1 });
        const user = { id: 1, name: 'Seeker' };

        const msg = await chatService.sendMessage(room.id, 'हर हर महादेव 🔱', user);
        assert.ok(msg.id, 'Message sent');

        // Toggle sacred reaction 🙏
        const reactions1 = await chatService.toggleReaction(room.id, msg.id, '🙏', user);
        assert.ok(reactions1['🙏'] && reactions1['🙏'].includes(user.id), 'Reaction added');

        // Toggle again to remove
        const reactions2 = await chatService.toggleReaction(room.id, msg.id, '🙏', user);
        assert.ok(!reactions2['🙏'] || !reactions2['🙏'].includes(user.id), 'Reaction removed');

        // Invalid reaction rejected
        await assert.rejects(async () => {
            await chatService.toggleReaction(room.id, msg.id, '💩', user);
        }, ValidationError);
    });
});
